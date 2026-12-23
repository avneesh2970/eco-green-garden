import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import { initializeAdmin } from './models/adminModel.js'
import connectCloudinary from './config/cloudinary.js'
import userRouter from './routes/userRoute.js'
import adminRouter from './routes/adminRoute.js' // Added Admin Router
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import clearRouter from './routes/clearRoute.js'
import enquiryRouter from './routes/enquiryRoute.js'
import blogRouter from './routes/blogRoute.js'


// App Config
const app = express()
const port = process.env.PORT || 4000

connectDB()
connectCloudinary()

// middlewares
app.use(express.json())
app.use(cors())

// api endpoints
app.use('/api/user', userRouter)
app.use('/api/admin', adminRouter)
app.use('/api/product', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)
app.use('/api/clear', clearRouter)
app.use('/api/enquiry', enquiryRouter)
app.use('/api/blog', blogRouter)

app.get('/', (req, res) => {
    res.send("API Working")
})

// Lightweight health check endpoint for Render / uptime monitors
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        uptime: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
    })
})

app.listen(port, () => {
    console.log('Backend Started on Port : ' + port)

    // Keep Render free tier awake by pinging /health every 14 minutes (Render injects RENDER_EXTERNAL_URL)
    const keepAliveBaseUrl = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '')
    const isServerless = Boolean(process.env.VERCEL)
    const enableKeepAlive = keepAliveBaseUrl && !isServerless && process.env.DISABLE_KEEP_ALIVE !== 'true'

    if (enableKeepAlive) {
        const PING_INTERVAL_MS = 14 * 60 * 1000
        const pingUrl = `${keepAliveBaseUrl}/health`
        console.log(`Keep-alive enabled: pinging ${pingUrl} every 14 min`)

        setInterval(async () => {
            try {
                const response = await fetch(pingUrl)
                console.log(`Keep-alive ping ${response.status} at ${new Date().toISOString()}`)
            } catch (err) {
                console.error('Keep-alive ping failed:', err.message)
            }
        }, PING_INTERVAL_MS)
    }
})