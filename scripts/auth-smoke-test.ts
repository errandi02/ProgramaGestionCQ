import { validateCredentials } from "../lib/auth";
import { env } from "../lib/env";

async function main() {
  const adminValid = validateCredentials(env.ADMIN_USERNAME, env.ADMIN_PASSWORD);
  const medValid = validateCredentials(env.MED_USERNAME, env.MED_PASSWORD);
  const invalid = validateCredentials(env.ADMIN_USERNAME, "incorrecta");

  console.log(
    JSON.stringify(
      {
        adminCredentialsAccepted: !!adminValid,
        medCredentialsAccepted: !!medValid,
        invalidCredentialsRejected: !invalid
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
