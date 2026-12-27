const mineflayer = require('@wp2508/mineflayer')

const host = process.env.MC_HOST || 'localhost'
const port = parseInt(process.env.MC_PORT || '25565', 10)
const username = process.env.MC_USER || 'Bot_Server'
const maxMinutes = parseInt(process.env.MAX_MINUTES || '330', 10)

// Пароль AuthMe для бота — запомни его!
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

  bot.on('message', (jsonMsg) => {
    if (authDone) return
    const text = jsonMsg.toString()

    // Если сервер просит зарегистрироваться — шлём /register
    if (/register/i.test(text) || /зарегистр/i.test(text)) {
      console.log('[Auth] Отправляю /register')
      bot.chat(`/register ${AUTH_PASSWORD} ${AUTH_PASSWORD}`)
      authDone = true
    }
    // Если просит войти — шлём /login
    else if (/login/i.test(text) || /войд/i.test(text)) {
      console.log('[Auth] Отправляю /login')
      bot.chat(`/login ${AUTH_PASSWORD}`)
      authDone = true
    }
  })

  // Страховка: если через 5 секунд ничего не пришло — пробуем /register
  setTimeout(() => {
    if (!authDone && bot.entity) {
      console.log('[Auth] Таймаут — пробую /register')
      bot.chat(`/register ${AUTH_PASSWORD} ${AUTH_PASSWORD}`)
      authDone = true
    }
  }, 5000)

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
