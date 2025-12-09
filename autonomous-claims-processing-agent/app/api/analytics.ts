import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Get status distribution
    const statusResult = await sql(`
      SELECT status as name, COUNT(*) as value
      FROM claims
      GROUP BY status
    `)

    // Get confidence score distribution
    const confidenceResult = await sql(`
      SELECT 
        CASE 
          WHEN confidence_score >= 0.9 THEN '90-100%'
          WHEN confidence_score >= 0.8 THEN '80-90%'
          WHEN confidence_score >= 0.7 THEN '70-80%'
          WHEN confidence_score >= 0.6 THEN '60-70%'
          ELSE 'Below 60%'
        END as name,
        COUNT(*) as value
      FROM claims
      WHERE confidence_score IS NOT NULL
      GROUP BY 1
      ORDER BY name DESC
    `)

    // Get processing volume by hour
    const volumeResult = await sql(`
      SELECT 
        TO_CHAR(created_at, 'HH00') as hour,
        COUNT(*) as count
      FROM claims
      WHERE created_at > NOW() - INTERVAL '24 hours'
      GROUP BY TO_CHAR(created_at, 'HH00')
      ORDER BY hour
    `)

    // Get aggregate stats
    const statsResult = await sql(`
      SELECT 
        COUNT(*) as total_claims,
        AVG(confidence_score) as avg_confidence,
        AVG(EXTRACT(EPOCH FROM (updated_at - created_at))) as avg_processing_time
      FROM claims
    `)

    const stats = statsResult[0] || {
      total_claims: 0,
      avg_confidence: 0,
      avg_processing_time: 0,
    }

    return Response.json({
      statusDistribution: statusResult,
      confidenceStats: confidenceResult,
      processingTimes: volumeResult,
      totalClaims: stats.total_claims,
      avgConfidence: stats.avg_confidence || 0,
      avgProcessingTime: stats.avg_processing_time || 0,
    })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return Response.json(
      {
        error: "Failed to fetch analytics",
        statusDistribution: [],
        confidenceStats: [],
        processingTimes: [],
        totalClaims: 0,
        avgConfidence: 0,
        avgProcessingTime: 0,
      },
      { status: 500 },
    )
  }
}
