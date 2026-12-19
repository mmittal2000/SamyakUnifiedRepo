// Sets a read-only DB URL for identity lookup (never printed), then runs the coverage robot with the given args.
const fs = require('fs'); const path = require('path');
const d = JSON.parse(fs.readFileSync(process.env.SVC_JSON, 'utf8'));
const raw = d.spec.template.spec.containers[0].env.find((e) => e.name === 'DATABASE_URL').value;
const u = new URL(raw.replace(/^postgres(ql)?:\/\//, 'http://'));
u.host = '127.0.0.1:' + (process.env.PGPORT_LOCAL || '5433'); u.search = '';
u.searchParams.set('sslmode', 'disable'); u.searchParams.set('options', '-c default_transaction_read_only=on');
process.env.SAMYAK_UX_ROBOT_DATABASE_URL = u.toString().replace(/^http:\/\//, 'postgresql://');
const script = path.join(process.env.PORTAL_DIR, 'tests', 'samyak_release_full_coverage_robot.js');
process.argv = [process.argv[0], script].concat(process.argv.slice(2));
require(script).main().then((c) => process.exit(c)).catch((e) => { process.stderr.write("coverage robot could not run: " + String(e && e.message).replace(/[^ ]+@[^ ]+/g, "<email>") + "\n"); process.exit(2); });
