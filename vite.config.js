import handler from './api/github.js'
function calendar(server){
  server.middlewares.use('/api/github',handler)
}
export default {
  plugins:[{name:'github-calendar',configureServer:calendar,configurePreviewServer:calendar}]
}
