// Give the CLI an unused loopback port and report the actual listener to the test.
import { Server } from 'node:net'
const listen = Server.prototype.listen
Server.prototype.listen = function (...args) {
  const cb = args.at(-1)
  this.once('listening', () => process.send({ port: this.address().port }))
  return listen.call(this, 0, '127.0.0.1', ...(typeof cb === 'function' ? [cb] : []))
}
