const { expect } = require('chai');
const { ethers } = require('hardhat');
const { time } = require('@nomicfoundation/hardhat-network-helpers');

describe('DFTokenEscrow · CORE-02 / CORE-03 / INT-03', function () {
  const amount = ethers.parseUnits('100', 6);
  const id = ethers.id('DF token rehearsal order');
  const scope = ethers.sha256(ethers.toUtf8Bytes('Agreed sample scope'));
  const manifest = ethers.sha256(ethers.toUtf8Bytes('Delivered report manifest'));
  const cancellation = ethers.sha256(ethers.toUtf8Bytes('Cancellation statement'));
  let payer, operator, other, token, escrow, typedData;

  before(async function () {
    typedData = await import('../checkout/payout.mjs');
  });

  beforeEach(async function () {
    [payer, operator, other] = await ethers.getSigners();
    token = await ethers.deployContract('MockUSDT', [amount], payer);
    escrow = await ethers.deployContract('DFTokenEscrow', [token.target, operator.address]);
    await escrow.connect(operator).openOrder(id, payer.address, scope, amount, await time.latest() + 600);
  });

  async function fund() {
    await token.connect(payer).approve(escrow.target, amount);
    await escrow.connect(payer).fund(id);
  }

  async function approvals() {
    const domain = typedData.payoutDomain(31337, escrow.target);
    const message = typedData.payoutMessage(await escrow.payouts(id));
    const sign = signer => signer.signTypedData(domain, typedData.payoutTypes, message);
    return [await sign(payer), await sign(operator)];
  }

  it('requires the registered payer and anchors the signed scope at funding', async function () {
    await expect(escrow.connect(other).fund(id)).to.be.revertedWith('Payer and open order required');
    await fund();
    const order = await escrow.orders(id);
    expect(order.scopeHash).to.equal(scope);
    expect(order.state).to.equal(2);
    expect(await token.balanceOf(escrow.target)).to.equal(amount);
    await expect(escrow.connect(payer).fund(id)).to.be.revertedWith('Payer and open order required');
  });

  it('refunds the full deposit to the payer before work starts', async function () {
    await fund();
    await expect(escrow.connect(other).refundBeforeStart(id)).to.be.revertedWith('Payer and unstarted order required');
    await expect(escrow.connect(payer).refundBeforeStart(id)).to.changeTokenBalances(
      token, [escrow, payer, operator], [-amount, amount, 0]
    );
    expect((await escrow.orders(id)).state).to.equal(6);
    await expect(escrow.connect(operator).start(id)).to.be.revertedWith('Funded order required');
  });

  it('releases fully against the delivered manifest after both approvals and only once', async function () {
    await fund();
    await escrow.connect(operator).start(id);
    await expect(escrow.connect(payer).refundBeforeStart(id)).to.be.revertedWith('Payer and unstarted order required');
    await escrow.connect(operator).proposePayout(id, manifest, amount, await time.latest() + 600);
    const signatures = await approvals();
    await expect(escrow.connect(other).settle(id, ...signatures)).to.be.revertedWith('Operator required');
    await expect(escrow.connect(operator).settle(id, ...signatures)).to.changeTokenBalances(
      token, [escrow, operator, payer], [-amount, amount, 0]
    );
    expect((await escrow.payouts(id)).evidenceHash).to.equal(manifest);
    await expect(escrow.connect(operator).settle(id, ...signatures)).to.be.revertedWith('Active order required');
  });

  it('invalidates the previous release and splits a cancellation 51/49', async function () {
    await fund();
    await escrow.connect(operator).start(id);
    await escrow.connect(operator).proposePayout(id, manifest, amount, await time.latest() + 600);
    const release = await approvals();
    await escrow.connect(payer).requestCancellation(id);
    await expect(escrow.connect(operator).settle(id, ...release)).to.be.revertedWith('Current unexpired proposal required');
    const paid = ethers.parseUnits('51', 6);
    await escrow.connect(operator).proposePayout(id, cancellation, paid, await time.latest() + 600);
    await expect(escrow.connect(operator).settle(id, ...release)).to.be.revertedWith('Wrong payer signature');
    await expect(escrow.connect(operator).settle(id, ...await approvals())).to.changeTokenBalances(
      token, [escrow, operator, payer], [-amount, paid, amount - paid]
    );
  });

  it('keeps expired approvals pending and allows a new two-party proposal', async function () {
    await fund();
    await escrow.connect(operator).start(id);
    await escrow.connect(payer).requestCancellation(id);
    const expires = await time.latest() + 120;
    await escrow.connect(operator).proposePayout(id, cancellation, 0, expires);
    const expired = await approvals();
    await time.increaseTo(expires + 1);
    await expect(escrow.connect(operator).settle(id, ...expired)).to.be.revertedWith('Current unexpired proposal required');
    expect(await token.balanceOf(escrow.target)).to.equal(amount);
    await escrow.connect(operator).proposePayout(id, cancellation, 0, await time.latest() + 600);
    const [payerSignature, operatorSignature] = await approvals();
    await expect(escrow.connect(operator).settle(id, payerSignature, payerSignature)).to.be.revertedWith('Wrong operator signature');
    await expect(escrow.connect(operator).settle(id, payerSignature, operatorSignature)).to.changeTokenBalance(token, payer, amount);
    expect((await escrow.orders(id)).state).to.equal(6);
  });
});
