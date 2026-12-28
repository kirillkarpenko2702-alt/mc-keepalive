const mineflayer = require('@wp2508/mineflayer')

const host = process.env.MC_HOST || 'localhost'
const port = parseInt(process.env.MC_PORT || '25565', 10)
const username = process.env.MC_USER || 'Bot_Server'
const maxMinutes = parseInt(process.env.MAX_MINUTES || '330', 10)

// Пароль AuthMe
const AUTH_PASSWORD = '89085757453c89085757453c'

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

  // Сразу после подключения отправляем /login (аккаунт уже зарегистрирован)
  bot.on('login', () => {
    if (authDone) return
    console.log('[Auth] Подключился → отправляю /login')
    bot.chat(`/login ${AUTH_PASSWORD}`)
    authDone = true
  })

  // Логируем все сообщения сервера и реагируем на подсказку /login
  bot.on('message', (jsonMsg) => {
    const text = jsonMsg.toString()
    console.log('[MSG]', text)

    if (authDone) return

    if (text.includes('/login') || text.toLowerCase().includes('login')) {
      console.log('[Auth] Вижу подсказку входа → отправляю /login')
      bot.chat(`/login ${AUTH_PASSWORD}`)
      authDone = true
    }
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
}, maxMinutes * 60 * 1000)
