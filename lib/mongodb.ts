import 'server-only'

import { MongoClient } from 'mongodb'

type Connection = {
  client: MongoClient
  connected?: Promise<MongoClient>
}

const mongoGlobal = globalThis as typeof globalThis & {
  mongoConnection?: Connection
}

export async function getDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is required')

  const connection = (mongoGlobal.mongoConnection ??= {
    client: new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000
    })
  })
  connection.connected ??= connection.client.connect().catch((error) => {
    connection.connected = undefined
    throw error
  })
  const client = await connection.connected
  return client.db(process.env.MONGO_DATABASE || undefined)
}
