// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

/**
 * @title RewardEscrow
 * @dev Escrow contract that locks tokens per order and releases them only after
 *      both the payer (client) and the operator sign an EIP‑712 settlement.
 *      Supports deadline, cancel, and replay‑attack protection via a nonce.
 */
contract RewardEscrow {
    using SafeERC20 for IERC20;
    using ECDSA for bytes32;

    struct Order {
        address payer;        // client who deposits the reward
        address operator;     // the Larklink operator that will receive the reward
        address token;        // ERC‑20 token address (USDT, LINK, …)
        uint256 amount;        // amount locked (in token decimals)
        uint256 deadline;      // timestamp after which the order cannot be settled
        bytes32 proofHash;    // SHA‑256 hash of the manifest (pdf + json + evidence)
        uint256 nonce;        // monotonic counter to prevent replay
        Status status;
    }

    enum Status { Pending, Settled, Cancelled }

    // orderId => Order
    mapping(bytes32 => Order) public orders;
    // whitelist operators that are allowed to receive rewards
    mapping(address => bool) public whitelisted;

    address public founder;

    // EIP‑712 domain separator – computed in constructor and used for signature verification
    bytes32 public immutable DOMAIN_SEPARATOR;
    // EIP‑712 domain typehash
    bytes32 public constant EIP712_DOMAIN_TYPEHASH = keccak256(
        "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"
    );
    // Typehash for the SettleOrder struct (unchanged)
    bytes32 public constant SETTLE_TYPEHASH = keccak256(
        "SettleOrder(bytes32 orderId,uint256 amount,address token,address operator,address payer,bytes32 proofHash,uint256 deadline,uint256 nonce)"
    );


    event OrderCreated(
        bytes32 indexed orderId,
        address indexed payer,
        address indexed operator,
        address token,
        uint256 amount,
        uint256 deadline,
        bytes32 proofHash
    );
    event OrderSettled(
        bytes32 indexed orderId,
        address operator,
        uint256 amount,
        bytes32 proofHash,
        bytes signatureOperator,
        bytes signaturePayer
    );
    event OrderCancelled(bytes32 indexed orderId);

    constructor() {
        founder = msg.sender;
        DOMAIN_SEPARATOR = keccak256(
            abi.encode(
                EIP712_DOMAIN_TYPEHASH,
                keccak256(bytes("RewardEscrow")),
                keccak256(bytes("1")),
                block.chainid,
                address(this)
            )
        );
    }

    // ------------------------------------------------------------
    // Owner functions
    // ------------------------------------------------------------
    function setWhitelist(address _operator, bool _allowed) external {
        require(msg.sender == founder, "Only founder");
        whitelisted[_operator] = _allowed;
    }

    // ------------------------------------------------------------
    // 1️⃣ Create an escrow order (called by the client)
    // ------------------------------------------------------------
    function createOrder(
        bytes32 orderId,
        address operator,
        address token,
        uint256 amount,
        uint256 deadline,
        bytes32 proofHash
    ) external {
        require(orders[orderId].payer == address(0), "Order exists");
        require(whitelisted[operator], "Operator not whitelisted");
        require(deadline > block.timestamp, "Deadline in past");
        require(amount > 0, "Zero amount");
        uint256 beforeBal = IERC20(token).balanceOf(address(this));
        // Transfer tokens from the client into this contract
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        uint256 afterBal = IERC20(token).balanceOf(address(this));
        require(afterBal - beforeBal == amount, "Transferred amount mismatch");

        orders[orderId] = Order({
            payer: msg.sender,
            operator: operator,
            token: token,
            amount: amount,
            deadline: deadline,
            proofHash: proofHash,
            nonce: 0,
            status: Status.Pending
        });

        emit OrderCreated(orderId, msg.sender, operator, token, amount, deadline, proofHash);
    }

    // ------------------------------------------------------------
    // 2️⃣ Settle the order – requires BOTH signatures (client + operator)
    // ------------------------------------------------------------
    function settleOrder(
        bytes32 orderId,
        uint256 nonce,
        bytes calldata payerSig,
        bytes calldata operatorSig
    ) external {
        Order storage o = orders[orderId];
        require(o.status == Status.Pending, "Not pending");
        require(block.timestamp <= o.deadline, "Deadline passed");
        require(nonce > o.nonce, "Invalid nonce");
        // Build the EIP‑712 struct hash
        bytes32 structHash = keccak256(
            abi.encode(
                SETTLE_TYPEHASH,
                orderId,
                o.amount,
                o.token,
                o.operator,
                o.payer,
                o.proofHash,
                o.deadline,
                nonce
            )
        );
        // Build the EIP‑712 digest (\x19\x01 || DOMAIN_SEPARATOR || structHash)
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, structHash));
        address recoveredPayer = digest.recover(payerSig);
        address recoveredOperator = digest.recover(operatorSig);
        require(recoveredPayer == o.payer, "Invalid payer signature");
        require(recoveredOperator == o.operator, "Invalid operator signature");

        // Transfer token to operator
        o.status = Status.Settled;
        o.nonce = nonce;
        IERC20(o.token).safeTransfer(o.operator, o.amount);

        emit OrderSettled(orderId, o.operator, o.amount, o.proofHash, operatorSig, payerSig);
    }

    // ------------------------------------------------------------
    // 3️⃣ Cancel (client can cancel before settlement)
    // ------------------------------------------------------------
    function cancelOrder(bytes32 orderId) external {
        Order storage o = orders[orderId];
        require(msg.sender == o.payer, "Only payer");
        require(o.status == Status.Pending, "Not pending");
        o.status = Status.Cancelled;
        // Refund tokens to the payer
        IERC20(o.token).safeTransfer(o.payer, o.amount);
        emit OrderCancelled(orderId);
    }
}
