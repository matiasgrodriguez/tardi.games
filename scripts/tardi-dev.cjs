const { existsSync, readFileSync } = require('node:fs')
const { createRequire } = require('node:module')
const { dirname, join } = require('node:path')

const requireFromGame = createRequire(join(process.cwd(), 'package.json'))
const buildPackage = requireFromGame.resolve('@juxhouse/tardi-build/package.json')
const requireFromBuild = createRequire(buildPackage)
const serverModule = requireFromBuild.resolve('webpack-dev-server')
const DevServer = requireFromBuild(serverModule)

// tardi-build 0.2.1 lints all Table modules, including the client webpack-dev-server
// injects by default. Load that client in the dev harness so the games still live-reload.
require.cache[serverModule].exports = class TardiDevServer extends DevServer {
  constructor(options, compiler) {
    const client = requireFromBuild.resolve('webpack-dev-server/client/index.js')
    new compiler.webpack.EntryPlugin(compiler.context, client + '?hot=false&live-reload=true', {
      name: 'dev-client',
    }).apply(compiler)

    super({
      ...options,
      client: false,
      hot: false,
      setupMiddlewares(middlewares, server) {
        server.app.get(['/dev/', '/dev/index.html'], (_req, res) => {
          const gameHarness = join(compiler.context, 'dev/index.html')
          const sdkHarness = join(dirname(buildPackage), 'harness/index.html')
          const html = readFileSync(existsSync(gameHarness) ? gameHarness : sdkHarness, 'utf8')
          res.type('html').send(html.replace(/<head(?:\s[^>]*)?>/i,
            '$&<script defer src="/dist/dev-client.js"></script>'))
        })
        return options.setupMiddlewares(middlewares, server)
      },
    }, compiler)
  }
}

process.argv[2] = 'dev'
requireFromBuild('./cli.js')
