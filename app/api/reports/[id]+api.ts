import { sql, pool, poolConnect } from '../../../src/db';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const reportId = params.id;

    await poolConnect;

    const result = await pool.request()
      .input('reportId', sql.Int, parseInt(reportId))
      .query(`
        SELECT r.*, u.email as user_email
        FROM Reports r
        INNER JOIN Users u ON r.user_id = u.id_user
        WHERE r.id = @reportId
      `);

    if (result.recordset.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Report not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const report = result.recordset[0];
    const reportData = {
      id: report.id.toString(),
      petId: report.pet_id,
      type: report.type,
      petType: report.pet_type,
      date: report.date,
      location: report.location,
      description: report.description,
      images: report.images ? JSON.parse(report.images) : [],
      status: report.status,
      userEmail: report.user_email,
      user: report.user_email.split('@')[0],
      userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
      timePublication: '• hace tiempo',
      address: report.location,
      createdAt: report.created_at
    };

    return new Response(JSON.stringify({
      success: true,
      data: reportData
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching report:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const reportId = params.id;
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

    // Delete report if belongs to user
    const deleteResult = await pool.request()
      .input('reportId', sql.Int, parseInt(reportId))
      .input('userId', sql.Int, userId)
      .query('DELETE FROM Reports WHERE id = @reportId AND user_id = @userId');

    if (deleteResult.rowsAffected[0] === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Report not found or no permission'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      message: 'Report deleted successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error deleting report:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const reportId = params.id;
    const body = await request.json();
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

    const { type, petType, date, location, description, images, status } = body;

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

    // Check if report belongs to user
    const reportCheck = await pool.request()
      .input('reportId', sql.Int, parseInt(reportId))
      .input('userId', sql.Int, userId)
      .query('SELECT id FROM Reports WHERE id = @reportId AND user_id = @userId');

    if (reportCheck.recordset.length === 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'No permission to edit this report'
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Update report
    await pool.request()
      .input('type', sql.VarChar, type)
      .input('petType', sql.VarChar, petType)
      .input('date', sql.VarChar, date)
      .input('location', sql.VarChar, location)
      .input('description', sql.VarChar, description)
      .input('images', sql.VarChar, JSON.stringify(images || []))
      .input('status', sql.VarChar, status)
      .input('reportId', sql.Int, parseInt(reportId))
      .query(`
        UPDATE Reports SET 
          type = @type, 
          pet_type = @petType, 
          date = @date, 
          location = @location, 
          description = @description, 
          images = @images, 
          status = @status,
          updated_at = GETDATE()
        WHERE id = @reportId
      `);

    return new Response(JSON.stringify({
      success: true,
      message: 'Report updated successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error updating report:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Internal server error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
