import { startOperations } from '../../products/larklink/m2/server.mjs';
import { settlementKey } from '../../products/larklink/pilot/settlement.mjs';
import { publisherFromEnvironment } from './df-attestation.mjs';

try {
  const [database, portText = '4322', ...extra] = process.argv.slice(2);
  const port = Number(portText);
  if (!database || extra.length || !Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('Usage: node onchain/scripts/df-ops.mjs <database> [port]');
  }
  const connection = await publisherFromEnvironment();
  let service;
  try {
    service = await startOperations({
      database, port, attestationPublisher: connection.publisher, settlement: settlementKey(),
      operatorToken: process.env.LARKLINK_M2_OPERATOR_KEY, viewerToken: process.env.LARKLINK_M2_VIEWER_KEY,
      founderToken: process.env.LARKLINK_M2_FOUNDER_KEY, operatorActor: process.env.LARKLINK_M2_OPERATOR_ACTOR,
      founderActor: process.env.LARKLINK_M2_FOUNDER_ACTOR,
    });
  } catch (error) {
    connection.close();
    throw error;
  }
  console.log(JSON.stringify({ url: service.url }));
  const stop = async () => {
    try {
      await service.close();
    } catch {
      process.exitCode = 1;
    } finally {
      connection.close();
    }
  };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
