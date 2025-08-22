import { sql, pool, poolConnect } from '../../src/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Extract user email from headers (simulate auth)
    const userEmail = request.headers.get('x-user-email');
    if (!userEmail) {
      return new Response(JSON.stringify({
        success: false,
        error: 'User not authenticated'
      }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { petId, type, petType, date, location, description, images, status = 'active' } = body;

    if (!type || !date || !location || !description || !images || images.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Missing required fields'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    await poolConnect;

    // Get user ID from email
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'User not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const userId = userResult.recordset[0].id_user;

    // Insert report into database
    const result = await pool.request()
      .input('petId', sql.Int, petId || null)
      .input('type', sql.VarChar, type)
      .input('petType', sql.VarChar, petType)
      .input('date', sql.VarChar, date)
      .input('location', sql.VarChar, location)
      .input('description', sql.VarChar, description)
      .input('images', sql.VarChar, JSON.stringify(images))
      .input('status', sql.VarChar, status)
      .input('userId', sql.Int, userId)
      .query(`
        INSERT INTO Reports (pet_id, type, pet_type, date, location, description, images, status, user_id, created_at)
        OUTPUT INSERTED.id
        VALUES (@petId, @type, @petType, @date, @location, @description, @images, @status, @userId, GETDATE())
      `);

    const reportId = result.recordset[0].id;

    return new Response(JSON.stringify({
      success: true,
      data: {
        reportId: reportId.toString()
      },
      message: 'Report created successfully'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creating report:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function GET(request: Request) {
  try {
    // For now, return empty list or implement fetching all reports if needed
    return new Response(JSON.stringify({
      success: true,
      data: {
        reports: []
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
