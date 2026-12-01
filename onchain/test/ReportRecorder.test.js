const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const { expect } = require('chai');
const { ethers } = require('hardhat');
const { deploy } = require('../scripts/deploy.js');

const coder = ethers.AbiCoder.defaultAbiCoder();
const workflowId = ethers.id('DF recorder test workflow');
const workflowName = '0x64662d7265636f726465';
const reportId = ethers.id('DF-SAMPLE report v1');
const revisedReportId = ethers.id('DF-SAMPLE report v2');
const sha256 = text => '0x' + createHash('sha256').update(text).digest('hex');
const manifest = JSON.stringify({
  version: 1,
  pdfSha256: sha256('sample PDF bytes'),
  jsonSha256: sha256('sample JSON bytes'),
  appendixSha256: sha256('sample AC-23 bytes'),
});
const manifestHash = sha256(manifest);
const revisedHash = sha256(manifest + '\n');
const encodeMetadata = (id, owner, creReportId = 42) =>
  ethers.solidityPacked(['bytes32', 'bytes10', 'address', 'uint16'], [id, workflowName, owner, creReportId]);
const encodeReport = (id = reportId, hash = manifestHash) => coder.encode(['bytes32', 'bytes32'], [id, hash]);

describe('ReportRecorder', function () {
  let recorder, admin, forwarder, workflowOwner, other;

  beforeEach(async function () {
    [admin, forwarder, workflowOwner, other] = await ethers.getSigners();
    recorder = await ethers.deployContract('ReportRecorder');
    await recorder.waitForDeployment();
    await recorder.setForwarder(forwarder.address, true);
    await recorder.setWorkflow(workflowId, workflowOwner.address, true);
  });

  it('supports ERC-165 and the Chainlink receiver selector', async function () {
    expect(await recorder.supportsInterface('0x01ffc9a7')).to.equal(true);
    expect(await recorder.supportsInterface(ethers.id('onReport(bytes,bytes)').slice(0, 10))).to.equal(true);
    expect(await recorder.supportsInterface('0xffffffff')).to.equal(false);
  });

  it('records the exact manifest SHA-256 when Forwarder supplies production metadata', async function () {
    const metadata = encodeMetadata(workflowId, workflowOwner.address);
    expect(ethers.dataLength(metadata)).to.equal(64);
    await expect(recorder.connect(forwarder).onReport(metadata, encodeReport()))
      .to.emit(recorder, 'ReportStored').withArgs(reportId, manifestHash, forwarder.address);
    const [storedHash, sender, timestamp] = await recorder.getReport(reportId);
    expect(storedHash).to.equal(sha256(manifest));
    expect(sender).to.equal(forwarder.address);
    expect(timestamp).to.be.gt(0n);
  });

  it('rejects malformed metadata, malformed payload and zero values', async function () {
    const writer = recorder.connect(forwarder);
    const metadata = encodeMetadata(workflowId, workflowOwner.address);
    await expect(writer.onReport('0x1234', encodeReport())).to.be.revertedWith('Invalid metadata length');
    await expect(writer.onReport(metadata, manifestHash)).to.be.revertedWith('Invalid report payload length');
    await expect(writer.onReport(metadata, encodeReport(ethers.ZeroHash))).to.be.revertedWith('Invalid report ID');
    await expect(writer.onReport(metadata, encodeReport(reportId, ethers.ZeroHash))).to.be.revertedWith('Invalid manifest hash');
  });

  it('binds the Forwarder, workflow and owner independently', async function () {
    const metadata = encodeMetadata(workflowId, workflowOwner.address);
    await expect(recorder.connect(other).onReport(metadata, encodeReport())).to.be.revertedWith('Forwarder not allowed');
    await expect(recorder.connect(forwarder).onReport(encodeMetadata(ethers.id('other workflow'), workflowOwner.address), encodeReport()))
      .to.be.revertedWith('Workflow not whitelisted');
    await expect(recorder.connect(forwarder).onReport(encodeMetadata(workflowId, admin.address), encodeReport()))
      .to.be.revertedWith('Workflow owner mismatch');
    await expect(recorder.connect(other).setWorkflow(workflowId, other.address, true)).to.be.revertedWith('Only owner');
    await recorder.setWorkflow(workflowId, ethers.ZeroAddress, false);
    await expect(recorder.connect(forwarder).onReport(metadata, encodeReport())).to.be.revertedWith('Workflow not whitelisted');
  });

  it('keeps an old version and emits nothing on retry even when CRE uses another report ID', async function () {
    const writer = recorder.connect(forwarder);
    const metadata = encodeMetadata(workflowId, workflowOwner.address);
    await writer.onReport(metadata, encodeReport());
    const original = await recorder.getReport(reportId);
    await writer.onReport(metadata, encodeReport(revisedReportId, revisedHash));
    const retry = await writer.onReport(encodeMetadata(workflowId, workflowOwner.address, 99), encodeReport());
    expect((await retry.wait()).logs).to.have.length(0);
    expect(await recorder.getReport(reportId)).to.deep.equal(original);
    expect((await recorder.getReport(revisedReportId))[0]).to.equal(revisedHash);
    expect(await recorder.latestManifestHash()).to.equal(revisedHash);
    await expect(writer.onReport(metadata, encodeReport(reportId, revisedHash)))
      .to.be.revertedWith('Hash mismatch for existing report');
  });

  it('limits direct publishing to the owner and applies the same write-once rule', async function () {
    await expect(recorder.connect(forwarder).storeReport(reportId, manifestHash)).to.be.revertedWith('Only owner');
    await expect(recorder.connect(forwarder).storeHash(manifestHash)).to.be.revertedWith('Only owner');
    await recorder.storeReport(reportId, manifestHash);
    const original = await recorder.getReport(reportId);
    expect((await (await recorder.storeReport(reportId, manifestHash)).wait()).logs).to.have.length(0);
    expect(await recorder.getReport(reportId)).to.deep.equal(original);
    await expect(recorder.storeReport(reportId, revisedHash)).to.be.revertedWith('Hash mismatch for existing report');
    await recorder.storeHash(manifestHash);
    expect((await (await recorder.storeHash(manifestHash)).wait()).logs).to.have.length(0);
  });
});

describe('ReportRecorder deployment on Hardhat', function () {
  it('aborts a wrong target chain before sending a transaction', async function () {
    const [signer] = await ethers.getSigners();
    const before = await ethers.provider.getTransactionCount(signer.address);
    await assert.rejects(deploy('recorder', '11155111'), /TARGET_CHAIN_ID does not match selected network/);
    expect(await ethers.provider.getTransactionCount(signer.address)).to.equal(before);
  });

  it('deploys one recorder, saves its receipt and reads the exact sample hash back', async function () {
    const [admin, forwarder, workflowOwner] = await ethers.getSigners();
    const before = await ethers.provider.getTransactionCount(admin.address);
    const { configPath, config } = await deploy('recorder', '31337');
    expect(await ethers.provider.getTransactionCount(admin.address)).to.equal(before + 1);
    expect(JSON.parse(await readFile(configPath, 'utf8'))).to.deep.equal(config);
    expect(config).to.have.keys(['network', 'chainId', 'reportRecorder', 'reportRecorderTxHash']);
    expect(config.network).to.equal('hardhat');
    expect(config.chainId).to.equal(31337);
    const receipt = await ethers.provider.getTransactionReceipt(config.reportRecorderTxHash);
    expect(receipt.status).to.equal(1);
    expect(receipt.contractAddress).to.equal(config.reportRecorder);

    const recorder = await ethers.getContractAt('ReportRecorder', config.reportRecorder);
    await recorder.setForwarder(forwarder.address, true);
    await recorder.setWorkflow(workflowId, workflowOwner.address, true);
    await recorder.connect(forwarder).onReport(encodeMetadata(workflowId, workflowOwner.address), encodeReport());
    const [storedHash] = await recorder.getReport(reportId);
    expect(storedHash).to.equal(sha256(manifest));
    console.log('Verified sample report SHA-256 ' + storedHash);
  });
});
