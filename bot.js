const mineflayer = require('@wp2508/mineflayer')

const host = process.env.MC_HOST || 'localhost'
const port = parseInt(process.env.MC_PORT || '25565', 10)
const username = process.env.MC_USER || 'Bot_Server'
const maxMinutes = parseInt(process.env.MAX_MINUTES || '330', 10)

// Пароль AuthMe
const AUTH_PASSWORD = '89085757453c89085757453c89085757453c'

function connect() {
  console.log(`Connecting to ${host}:${port} as ${username}`)

  const bot = mineflayer.createBot({
    host,
    port,
    username,
    version: '1.21.11',
    auth: 'offline',
    keepAlive: true,
    checkTimeoutInterval: 30000
  })

  let authDone = false

  // Отправляем команду сразу после подключения (до spawn)
  bot.on('login', () => {
    if (authDone) return
    console.log('[Auth] Подключился → отправляю /register')
    bot.chat(`/register ${AUTH_PASSWORD} ${AUTH_PASSWORD}`)
    authDone = true
  })

  // Логируем все сообщения сервера
  bot.on('message', (jsonMsg) => {
    console.log('[MSG]', jsonMsg.toString())
  })

  bot.on('spawn', () => {
    console.log('SPAWNED - session held')
  })

  bot.on('kicked', (reason) => {
    console.log('kicked:', JSON.stringify(reason))
  })

  bot.on('end', () => {
    console.log('disconnected')
    setTimeout(connect, 20000)
  })

  bot.on('error', (err) => {
    console.log('error:', err.message)
  })
}

connect()

setTimeout(() => {
  console.log('Max session time reached, exiting')
  process.exit(0)
}, maxMinutes * 60 * 1000)}, maxMinutes * 60 * 1000)
