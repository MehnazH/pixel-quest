
import mongoose from 'mongoose'
import dns from 'node:dns'

// Use Google and Cloudflare DNS servers
dns.setServers(['8.8.8.8', '1.1.1.1'])

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from .env')
    }

    const connection = await mongoose.connect(
      process.env.MONGO_URI
    )

    console.log('================================')
    console.log('  MONGODB CONNECTED SUCCESSFULLY')
    console.log(`  Host: ${connection.connection.host}`)
    console.log(`  Database: ${connection.connection.name}`)
    console.log('================================')

  } catch (error) {
    console.error('MongoDB connection failed:')
    console.error(error.message)
    process.exit(1)
  }
}

export default connectDB
