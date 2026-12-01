const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('RewardEscrow', function () {
  let RewardEscrow, escrow, token, owner, payer, operator, other;
  const amount = ethers.parseUnits('25', 6); // USDT 6 decimals
  const deadline = Math.floor(Date.now() / 1000) + 3600; // +1h

  beforeEach(async function () {
    [owner, payer, operator, other] = await ethers.getSigners();
    // Deploy a mock ERC20 token (OpenZeppelin ERC20 preset for test)
    const ERC20Mock = await ethers.getContractFactory('ERC20Mock');
    token = await ERC20Mock.deploy('MockUSDT', 'MUSDT', payer.address, ethers.parseUnits('1000', 6));
    await token.waitForDeployment();

    RewardEscrow = await ethers.getContractFactory('RewardEscrow');
    escrow = await RewardEscrow.deploy();
    await escrow.waitForDeployment();
    // whitelist operator
    await escrow.setWhitelist(operator.address, true);
  });

  it('should create an order and lock tokens', async function () {
    const orderId = ethers.keccak256(ethers.toUtf8Bytes('order-1'));
    const proofHash = ethers.keccak256(ethers.toUtf8Bytes('dummy-proof'));
    await token.connect(payer).approve(escrow.target, amount);
    await escrow.connect(payer).createOrder(orderId, operator.address, token.target, amount, deadline, proofHash);
    const order = await escrow.orders(orderId);
    expect(order.payer).to.equal(payer.address);
    expect(order.amount).to.equal(amount);
    expect(order.status).to.equal(0); // Pending
    // token balance of escrow should now be amount
    expect(await token.balanceOf(escrow.target)).to.equal(amount);
  });

  it('should settle order after both signatures', async function () {
    const orderId = ethers.keccak256(ethers.toUtf8Bytes('order-2'));
    const proofHash = ethers.keccak256(ethers.toUtf8Bytes('dummy-proof-2'));
    await token.connect(payer).approve(escrow.target, amount);
    await escrow.connect(payer).createOrder(orderId, operator.address, token.target, amount, deadline, proofHash);


            // Build EIP‑712 typed data for settlement
        const network = await ethers.provider.getNetwork();
        const domain = {
          name: "RewardEscrow",
          version: "1",
          chainId: network.chainId,
          verifyingContract: escrow.target
        };
        const types = {
          SettleOrder: [
            { name: "orderId", type: "bytes32" },
            { name: "amount", type: "uint256" },
            { name: "token", type: "address" },
            { name: "operator", type: "address" },
            { name: "payer", type: "address" },
            { name: "proofHash", type: "bytes32" },
            { name: "deadline", type: "uint256" },
            { name: "nonce", type: "uint256" }
          ]
        };
        const value = {
          orderId,
          amount,
          token: token.target,
          operator: operator.address,
          payer: payer.address,
          proofHash,
          deadline,
          nonce: 1
        };
        const payerSig = await payer.signTypedData(domain, types, value);
        const operatorSig = await operator.signTypedData(domain, types, value);
        await escrow.connect(operator).settleOrder(orderId, 1, payerSig, operatorSig);

    const order = await escrow.orders(orderId);
    expect(order.status).to.equal(1); // Settled
    // operator should receive tokens
    expect(await token.balanceOf(operator.address)).to.equal(amount);
  });

  it('should allow payer to cancel before settlement', async function () {
    const orderId = ethers.keccak256(ethers.toUtf8Bytes('order-3'));
    const proofHash = ethers.keccak256(ethers.toUtf8Bytes('dummy-proof-3'));
    await token.connect(payer).approve(escrow.target, amount);
    await escrow.connect(payer).createOrder(orderId, operator.address, token.target, amount, deadline, proofHash);
    await escrow.connect(payer).cancelOrder(orderId);
    const order = await escrow.orders(orderId);
    expect(order.status).to.equal(2); // Cancelled
    // payer gets refund
    expect(await token.balanceOf(payer.address)).to.equal(ethers.parseUnits('1000', 6));
  });
});
