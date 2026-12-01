import { getDatabase } from '@/lib/mongodb'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const database = await getDatabase()
    await database.command({ ping: 1 }, { timeoutMS: 1000 })
    return Response.json(
      { status: 'healthy', database: 'connected' },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch {
    return Response.json(
      { status: 'unhealthy', database: 'unavailable' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
