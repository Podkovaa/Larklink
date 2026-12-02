import { OpsError } from './ops.mjs';

export async function publishAttestation(ops, publisher, id, version, retry) {
  const job = ops.prepareAttestation(id, version, publisher.target);
  if (job.status === 'confirmed') return job;
  // Never send again until the recorder has been checked for the original write.
  const reconcile = async () => {
    const found = await publisher.lookup(job);
    if (!found || found.pending) return found;
    if (!/^0x[a-f0-9]{64}$/.test(found.txHash) || !Number.isSafeInteger(found.blockNumber) || found.blockNumber < 0) {
      throw new Error('Invalid recorder receipt');
    }
    return ops.confirmAttestation(id, version, found);
  };
  try {
    const found = await reconcile();
    if (found) return found.pending ? ops.attestation(id, version) : found;
    const claim = ops.claimAttestation(id, version, retry);
    if (!claim) return ops.attestation(id, version);

    const executionId = await publisher.submit(claim);
    if (executionId !== undefined) {
      if (typeof executionId !== 'string' || !/^0x[a-f0-9]{64}$/i.test(executionId)) {
        throw new Error('Invalid CRE execution ID');
      }
      ops.saveAttestationExecution(id, version, claim.attempt, executionId);
    }
    const confirmed = await reconcile();
    return confirmed && !confirmed.pending ? confirmed : ops.attestation(id, version);
  } catch (error) {
    if (error instanceof OpsError) throw error;
    throw new OpsError('The transaction could not be confirmed. Check its status before retrying.', 503);
  }
}
