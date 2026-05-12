const http = require('http');

const server = http.createServer((request, response) => {
    console.log(`Recebi um ${request.method} em : ${request.url}`);

    response.statusCode = 200;
    response.setHeader('')
})