const zmq = require('zeromq');
const sock = new zmq.Reply();

let min = 0, max = 0, currentGuess = 0;

async function start() {
  await sock.bind('tcp://*:3000');
  console.log('Готов к игре... (порт 3000)');
  
  while (true) {
    const [msg] = await sock.receive();
    const data = JSON.parse(msg.toString());
    console.log(`Клиент: ${msg}`);
    
    if (data.range) {
      [min, max] = data.range.split('-').map(Number);
      currentGuess = Math.floor((min + max) / 2);
    } else if (data.hint === 'more') {
      min = currentGuess + 1;
      currentGuess = Math.floor((min + max) / 2);
    } else if (data.hint === 'less') {
      max = currentGuess - 1;
      currentGuess = Math.floor((min + max) / 2);
    }
    
    await sock.send(JSON.stringify({ answer: currentGuess }));
    console.log(`Сервер: ${currentGuess}`);
  }
}

start().catch(console.error);