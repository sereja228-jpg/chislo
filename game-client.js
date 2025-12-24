const zmq = require('zeromq');
const sock = new zmq.Request();

const min = parseInt(process.argv[2]) || 1;
const max = parseInt(process.argv[3]) || 100;
const secret = Math.floor(Math.random() * (max - min + 1)) + min;

async function start() {
  await sock.connect('tcp://localhost:3000');
  console.log(`Загадано: ${secret} (${min}-${max})`);
  
  let message = { range: `${min}-${max}` };
  
  while (true) {
    console.log(`Отправляю: ${JSON.stringify(message)}`);
    await sock.send(JSON.stringify(message));
    
    const [response] = await sock.receive();
    const data = JSON.parse(response.toString());
    console.log(`Сервер ответил: ${data.answer}`);
    
    if (data.answer === secret) {
      console.log('✅ Угадал!');
      break;
    } else if (data.answer < secret) {
      message = { hint: 'more' };
    } else {
      message = { hint: 'less' };
    }
  }
  
  sock.close();
}

if (require.main === module) {
  if (process.argv.length < 4) {
    console.log('Используйте: node game-client.js <min> <max>');
    console.log('Пример: node game-client.js 1 100');
    process.exit(1);
  }
  start().catch(console.error);
}