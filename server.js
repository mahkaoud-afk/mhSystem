const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.static('public'));

const MAX_NUMBER = 500;
const EMPLOYEES_COUNT = 7;

// بيانات النظام المركزية
let systemData = {
  nextNumber: 1,
  totalServed: 0,
  currentCustomer: new Array(EMPLOYEES_COUNT).fill(null),
  lastCustomer: new Array(EMPLOYEES_COUNT).fill(null)
};

console.log('🚀 خادم نظام الزبائن يعمل...');

function broadcastState() {
  io.emit('state', systemData);
  console.log('📡 تم بث التحديث:', systemData.nextNumber);
}

io.on('connection', (socket) => {
  console.log(`✅ جهاز متصل: ${socket.id}`);
  socket.emit('state', systemData);

  socket.on('requestCustomer', (empId) => {
    console.log(`📞 طلب زبون من الموظف ${empId}`);
    
    if (systemData.currentCustomer[empId] !== null) {
      const finished = systemData.currentCustomer[empId];
      systemData.lastCustomer[empId] = finished;
      systemData.currentCustomer[empId] = null;
      systemData.totalServed++;
    }
    
    if (systemData.nextNumber <= MAX_NUMBER) {
      systemData.currentCustomer[empId] = systemData.nextNumber;
      systemData.nextNumber++;
    }
    
    broadcastState();
  });

  socket.on('resetSystem', () => {
    systemData = {
      nextNumber: 1,
      totalServed: 0,
      currentCustomer: new Array(EMPLOYEES_COUNT).fill(null),
      lastCustomer: new Array(EMPLOYEES_COUNT).fill(null)
    };
    broadcastState();
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🎯 الخادم يعمل على المنفذ ${PORT}`);
});