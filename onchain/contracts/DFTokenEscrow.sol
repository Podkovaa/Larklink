// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/// @notice Rehearsal escrow for Feed Policy Check on Hardhat and Sepolia.
contract DFTokenEscrow is ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum State { None, Open, Funded, Started, CancellationRequested, Settled, Refunded }
    enum Action { None, Release, Cancel }

    struct Order {
        address payer;
        bytes32 scopeHash;
        uint256 amount;
        uint64 fundBy;
        State state;
        uint256 revision;
    }

    struct Payout {
        bytes32 orderId;
        uint256 revision;
        uint8 action;
        address payer;
        address operator;
        address token;
        bytes32 scopeHash;
        bytes32 evidenceHash;
        uint256 operatorAmount;
        uint256 payerAmount;
        uint64 expiresAt;
    }

    bytes32 public constant PAYOUT_TYPEHASH = keccak256(
        "Payout(bytes32 orderId,uint256 revision,uint8 action,address payer,address operator,address token,bytes32 scopeHash,bytes32 evidenceHash,uint256 operatorAmount,uint256 payerAmount,uint64 expiresAt)"
    );
    bytes32 private constant DOMAIN_TYPEHASH = keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");

    IERC20 public immutable token;
    address public immutable operator;
    mapping(bytes32 => Order) public orders;
    mapping(bytes32 => Payout) public payouts;

    event OrderOpened(bytes32 indexed orderId, address indexed payer, bytes32 scopeHash, uint256 amount, uint64 fundBy);
    event OrderFunded(bytes32 indexed orderId, uint256 amount);
    event WorkStarted(bytes32 indexed orderId);
    event CancellationRequested(bytes32 indexed orderId, uint256 revision);
    event PayoutProposed(bytes32 indexed orderId, uint256 indexed revision, uint8 action, bytes32 evidenceHash);
    event PayoutConfirmed(bytes32 indexed orderId, uint256 indexed revision, uint8 action, uint256 operatorAmount, uint256 payerAmount, bytes32 evidenceHash);

    modifier onlyOperator() {
        require(msg.sender == operator, "Operator required");
        _;
    }

    constructor(IERC20 paymentToken, address orderOperator) {
        require(block.chainid == 31337 || block.chainid == 11155111, "Rehearsal chain required");
        require(address(paymentToken).code.length > 0 && orderOperator != address(0), "Invalid configuration");
        token = paymentToken;
        operator = orderOperator;
    }

    function domainSeparator() public view returns (bytes32) {
        return keccak256(abi.encode(
            DOMAIN_TYPEHASH, keccak256("Larklink DF Token Escrow"), keccak256("1"), block.chainid, address(this)
        ));
    }

    function openOrder(bytes32 orderId, address payer, bytes32 scopeHash, uint256 amount, uint64 fundBy) external onlyOperator {
        require(orderId != bytes32(0) && orders[orderId].state == State.None, "Invalid or existing order");
        require(payer != address(0) && payer != operator, "Distinct payer required");
        require(scopeHash != bytes32(0) && amount > 0 && fundBy > block.timestamp, "Invalid terms");
        orders[orderId] = Order(payer, scopeHash, amount, fundBy, State.Open, 0);
        emit OrderOpened(orderId, payer, scopeHash, amount, fundBy);
    }

    function fund(bytes32 orderId) external nonReentrant {
        Order storage order = orders[orderId];
        require(order.state == State.Open && msg.sender == order.payer, "Payer and open order required");
        require(block.timestamp <= order.fundBy, "Funding expired");
        order.state = State.Funded;
        uint256 balanceBefore = token.balanceOf(address(this));
        token.safeTransferFrom(msg.sender, address(this), order.amount);
        require(token.balanceOf(address(this)) == balanceBefore + order.amount, "Incorrect deposit");
        emit OrderFunded(orderId, order.amount);
    }

    function start(bytes32 orderId) external onlyOperator {
        Order storage order = orders[orderId];
        require(order.state == State.Funded, "Funded order required");
        order.state = State.Started;
        emit WorkStarted(orderId);
    }

    function refundBeforeStart(bytes32 orderId) external nonReentrant {
        Order storage order = orders[orderId];
        require(order.state == State.Funded && msg.sender == order.payer, "Payer and unstarted order required");
        order.state = State.Refunded;
        token.safeTransfer(order.payer, order.amount);
        emit PayoutConfirmed(orderId, 0, uint8(Action.Cancel), 0, order.amount, bytes32(0));
    }

    function requestCancellation(bytes32 orderId) external {
        Order storage order = orders[orderId];
        require(msg.sender == order.payer || msg.sender == operator, "Order participant required");
        require(order.state == State.Started, "Started order required");
        order.state = State.CancellationRequested;
        order.revision++;
        delete payouts[orderId];
        emit CancellationRequested(orderId, order.revision);
    }

    function proposePayout(bytes32 orderId, bytes32 evidenceHash, uint256 operatorAmount, uint64 expiresAt) external onlyOperator {
        Order storage order = orders[orderId];
        Action action = order.state == State.Started ? Action.Release : Action.Cancel;
        require(order.state == State.Started || order.state == State.CancellationRequested, "Active order required");
        require(evidenceHash != bytes32(0) && expiresAt > block.timestamp, "Invalid proposal");
        require(operatorAmount <= order.amount && (action == Action.Cancel || operatorAmount == order.amount), "Invalid payout amount");
        order.revision++;
        payouts[orderId] = Payout(
            orderId, order.revision, uint8(action), order.payer, operator, address(token),
            order.scopeHash, evidenceHash, operatorAmount, order.amount - operatorAmount, expiresAt
        );
        emit PayoutProposed(orderId, order.revision, uint8(action), evidenceHash);
    }

    function settle(bytes32 orderId, bytes calldata payerSignature, bytes calldata operatorSignature) external onlyOperator nonReentrant {
        Order storage order = orders[orderId];
        require(order.state == State.Started || order.state == State.CancellationRequested, "Active order required");
        Payout memory payout = payouts[orderId];
        require(payout.revision != 0 && payout.revision == order.revision && block.timestamp <= payout.expiresAt, "Current unexpired proposal required");
        bytes32 digest = keccak256(abi.encodePacked(hex"1901", domainSeparator(), keccak256(abi.encode(PAYOUT_TYPEHASH, payout))));
        require(ECDSA.recover(digest, payerSignature) == order.payer, "Wrong payer signature");
        require(ECDSA.recover(digest, operatorSignature) == operator, "Wrong operator signature");

        order.state = payout.payerAmount == order.amount ? State.Refunded : State.Settled;
        if (payout.operatorAmount != 0) token.safeTransfer(operator, payout.operatorAmount);
        if (payout.payerAmount != 0) token.safeTransfer(order.payer, payout.payerAmount);
        emit PayoutConfirmed(orderId, payout.revision, payout.action, payout.operatorAmount, payout.payerAmount, payout.evidenceHash);
    }
}
