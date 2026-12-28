// A small bridge from the Upstash REST calls that api/_store.js makes to a real Redis server.
import { createServer } from 'node:http'
import { connect } from 'node:net'

export const encode = args => `*${args.length}\r\n${args.map(a => `$${Buffer.byteLength(a)}\r\n${a}\r\n`).join('')}`

// Sends a transaction and reads the integers that EXEC returns.
function transaction([host, port], commands) {
  return new Promise((resolve, reject) => {
    const socket = connect(Number(port), host)
    let text = ''
    socket.setTimeout(3000, () => socket.destroy(new Error('redis timeout')))
    socket.on('error', reject)
    socket.on('data', data => {
      text += data
      const exec = text.match(new RegExp(`\\*${commands.length}\\r\\n((?::-?\\d+\\r\\n){${commands.length}})`))
      if (exec) {
        socket.end()
        resolve(exec[1].trim().split('\r\n').map(line => ({ result: Number(line.slice(1)) })))
      } else if (/^-/m.test(text)) {
        socket.destroy()
        reject(new Error(text))
      }
    })
    socket.write([['MULTI'], ...commands, ['EXEC']].map(encode).join(''))
  })
}

export async function startRedisRest(address, token) {
  const server = createServer(async (request, response) => {
    let body = ''
    for await (const chunk of request) body += chunk
    if (request.url !== '/multi-exec' || request.headers.authorization !== `Bearer ${token}`) {
      response.writeHead(401).end()
      return
    }
    try {
      response.end(JSON.stringify(await transaction(address.split(':'), JSON.parse(body))))
    } catch (error) {
      response.writeHead(500).end(String(error))
    }
  })
  await new Promise(resolve => { server.listen(0, '127.0.0.1', resolve) })
  return { url: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() }
}
