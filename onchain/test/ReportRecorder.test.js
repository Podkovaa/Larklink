const { expect } = require('chai');
const { ethers } = require('hardhat');

/**
 * Helper to encode the 64‑byte metadata expected by ReportRecorder.
 * Layout (packed):
 *   - bytes32 workflowId (32 bytes)
 *   - bytes10 workflowName (10 bytes, placeholder)
 *   - address workflowOwner (20 bytes)
 *   - uint16 reportId (2 bytes)
 */
function encodeMetadata(workflowId, workflowOwner, reportId) {
  // placeholder name (10 zero bytes)
  const workflowName = '0x' + '00'.repeat(10);
  const reportIdBytes = ethers.hexZeroPad(ethers.hexlify(reportId), 2);
  return ethers.concat([
    workflowId,
    workflowName,
    ethers.hexZeroPad(workflowOwner, 20),
    reportIdBytes
  ]);
}

describe('ReportRecorder', function () {
  let recorder;
  let owner;
  let forwarder;
  let workflow;
  let workflowId;
  const reportId = 42; // example uint16
  const manifestHash = ethers.hexlify(ethers.randomBytes(32)); // fake SHA‑256 hash

    beforeEach(async function () {
        [owner, forwarder, workflow] = await ethers.getSigners();
        const Recorder = await ethers.getContractFactory('ReportRecorder');
        recorder = await Recorder.deploy();
        await recorder.waitForDeployment();

        // Compute workflowId and whitelist forwarder and workflow
        workflowId = ethers.hexZeroPad(workflow.address, 32);
        await recorder.setForwarder(forwarder.address, true);
        await recorder.connect(owner).setWorkflow(workflowId, true);
    });

  it('accepts valid metadata and hash', async function () {
    const metadata = encodeMetadata(workflowId, owner.address, reportId);
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    const [storedHash, sender, ts] = await recorder.getReport(ethers.hexZeroPad(ethers.hexlify(reportId), 32));
    expect(storedHash).to.equal(manifestHash);
    expect(sender).to.equal(forwarder.address);
    expect(ts).to.be.gt(0);
  });

  it('rejects invalid metadata length', async function () {
    const badMetadata = ethers.hexlify('0x1234');
    await expect(recorder.connect(forwarder).onReport(badMetadata, manifestHash)).to.be.revertedWith('Invalid metadata length');
  });

  it('rejects unwhitelisted forwarder', async function () {
    const metadata = encodeMetadata(workflowId, owner.address, reportId);
    const other = ethers.Wallet.createRandom().connect(ethers.provider);
    await expect(recorder.connect(other).onReport(metadata, manifestHash)).to.be.revertedWith('Forwarder not allowed');
  });

  it('rejects unwhitelisted workflow', async function () {
    const metadata = encodeMetadata(ethers.hexZeroPad(forwarder.address, 32), owner.address, reportId);
    await expect(recorder.connect(forwarder).onReport(metadata, manifestHash)).to.be.revertedWith('Workflow not whitelisted');
  });

  it('rejects workflow owner mismatch', async function () {
    const metadata = encodeMetadata(workflowId, forwarder.address, reportId);
    await expect(recorder.connect(forwarder).onReport(metadata, manifestHash)).to.be.revertedWith('Workflow owner mismatch');
  });

  it('is idempotent for same ID and hash', async function () {
    const metadata = encodeMetadata(workflowId, owner.address, reportId);
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    // second call should succeed without reverting
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    const [storedHash] = await recorder.getReport(ethers.hexZeroPad(ethers.hexlify(reportId), 32));
    expect(storedHash).to.equal(manifestHash);
  });

  it('reverts when same ID but different hash', async function () {
    const metadata = encodeMetadata(workflowId, owner.address, reportId);
    await recorder.connect(forwarder).onReport(metadata, manifestHash);
    const differentHash = ethers.hexlify(ethers.randomBytes(32));
    await expect(recorder.connect(forwarder).onReport(metadata, differentHash)).to.be.revertedWith('Hash mismatch for existing report');
  });
});
