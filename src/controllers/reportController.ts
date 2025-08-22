import { Request, Response } from 'express';
import { sql, getDatabasePool } from '../db.js';

interface AuthenticatedRequest extends Request {
  user?: { email: string };
}

const createReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  console.log('Creating report with data:', req.body);
  
  const { petId, type, petType, date, location, description, images, status = 'active', isPetOwner = false } = req.body;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    // Get user ID from email
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Insert report into database with proper categorization
    const result = await pool.request()
      .input('petId', sql.Int, petId || null)
      .input('type', sql.VarChar, type)
      .input('petType', sql.VarChar, petType)
      .input('date', sql.VarChar, date)
      .input('location', sql.VarChar, location)
      .input('description', sql.VarChar, description)
      .input('images', sql.VarChar, JSON.stringify(images || []))
      .input('status', sql.VarChar, status)
      .input('userId', sql.Int, userId)
      .input('isPetOwner', sql.Bit, isPetOwner)
      .query(`
        INSERT INTO Reports (pet_id, type, pet_type, date, location, description, images, status, user_id, is_own_pet, created_at)
        VALUES (@petId, @type, @petType, @date, @location, @description, @images, @status, @userId, @isPetOwner, GETDATE());
        SELECT SCOPE_IDENTITY() as id;
      `);

    const reportId = result.recordset[0].id;

    console.log('Report created successfully with ID:', reportId);

    res.status(201).json({ 
      message: 'Reporte creado exitosamente',
      reportId: reportId.toString()
    });

  } catch (err: any) {
    console.error('Error creating report:', err);
    
    if (err.message && err.message.includes('Invalid object name')) {
      res.status(500).json({ 
        error: 'La tabla de reportes no existe. Contacta al administrador.' 
      });
    } else {
      res.status(500).json({ error: err.message || 'Error interno del servidor' });
    }
  }
};

const getAllReports = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const pool = await getDatabasePool();

    const result = await pool.request()
      .query(`
        SELECT r.*, u.email as user_email
        FROM Reports r
        INNER JOIN Users u ON r.user_id = u.id_user
        WHERE r.status = 'active'
        ORDER BY r.created_at DESC
      `);

    const reports = result.recordset.map((report: any) => ({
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
      createdAt: report.created_at
    }));

    res.json({ reports });

  } catch (err: any) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const getUserReports = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    // Get user ID from email
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Get all reports for this user
    const reportsResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT * FROM Reports 
        WHERE user_id = @userId
        ORDER BY created_at DESC
      `);

    const reports = reportsResult.recordset.map((report: any) => ({
      id: report.id.toString(),
      petId: report.pet_id,
      type: report.type,
      petType: report.pet_type,
      date: report.date,
      location: report.location,
      description: report.description,
      images: report.images ? JSON.parse(report.images) : [],
      status: report.status,
      createdAt: report.created_at
    }));

    res.json({ reports });

  } catch (err: any) {
    console.error('Error fetching user reports:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const getUserMissingReports = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    const reportsResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT r.*, p.nom as pet_name, p.raza as pet_breed
        FROM Reports r
        LEFT JOIN Perro p ON r.pet_id = p.id
        WHERE r.user_id = @userId AND r.is_own_pet = 1 AND r.type = 'missing'
        ORDER BY r.created_at DESC
      `);

    const reports = reportsResult.recordset.map((report: any) => ({
      id: report.id.toString(),
      title: `${report.pet_name || report.pet_type} perdido - ${report.location}`,
      date: report.date,
      location: report.location,
      description: report.description,
      images: report.images ? JSON.parse(report.images) : [],
      status: report.status,
      petName: report.pet_name,
      petBreed: report.pet_breed,
      createdAt: report.created_at,
      type: 'missing'
    }));

    res.json({ reports });

  } catch (err: any) {
    console.error('Error fetching missing reports:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const getUserSightedReports = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    const reportsResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT * FROM Reports 
        WHERE user_id = @userId AND type = 'sighted'
        ORDER BY created_at DESC
      `);

    const reports = reportsResult.recordset.map((report: any) => ({
      id: report.id.toString(),
      title: `${report.pet_type} avistado - ${report.location}`,
      date: report.date,
      location: report.location,
      description: report.description,
      images: report.images ? JSON.parse(report.images) : [],
      status: report.status,
      createdAt: report.created_at,
      type: 'sighted'
    }));

    res.json({ reports });

  } catch (err: any) {
    console.error('Error fetching sighted reports:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const getUserReportsByUsername = async (req: Request, res: Response): Promise<void> => {
  const { username } = req.params;

  try {
    const pool = await getDatabasePool();

    // Get user ID from username
    const userResult = await pool.request()
      .input('username', sql.VarChar, username)
      .query('SELECT id_user FROM Users WHERE email LIKE @username + \'%\'');
    
    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Get all reports for this user
    const reportsResult = await pool.request()
      .input('userId', sql.Int, userId)
      .query(`
        SELECT r.*, p.nom as pet_name, p.raza as pet_breed
        FROM Reports r
        LEFT JOIN Perro p ON r.pet_id = p.id
        WHERE r.user_id = @userId AND r.status = 'active'
        ORDER BY r.created_at DESC
      `);

    const reports = reportsResult.recordset.map((report: any) => ({
      id: report.id.toString(),
      title: report.is_own_pet 
        ? `${report.pet_name || report.pet_type} perdido - ${report.location}`
        : `${report.pet_type} avistado - ${report.location}`,
      date: report.date,
      location: report.location,
      description: report.description,
      images: report.images ? JSON.parse(report.images) : [],
      status: report.status,
      type: report.type,
      isOwnPet: report.is_own_pet,
      petName: report.pet_name,
      petBreed: report.pet_breed,
      createdAt: report.created_at
    }));

    res.json({ reports });

  } catch (err: any) {
    console.error('Error fetching user reports:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const getReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { reportId } = req.params;

  try {
    const pool = await getDatabasePool();

    const result = await pool.request()
      .input('reportId', sql.Int, reportId)
      .query(`
        SELECT r.*, u.email as user_email
        FROM Reports r
        INNER JOIN Users u ON r.user_id = u.id_user
        WHERE r.id = @reportId
      `);

    if (result.recordset.length === 0) {
      res.status(404).json({ error: 'Reporte no encontrado' });
      return;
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

    res.json(reportData);

  } catch (err: any) {
    console.error('Error fetching report:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const updateReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { reportId } = req.params;
  const { type, petType, date, location, description, images, status } = req.body;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    // Verify report belongs to user
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Check if report belongs to user
    const reportCheck = await pool.request()
      .input('reportId', sql.Int, reportId)
      .input('userId', sql.Int, userId)
      .query('SELECT id FROM Reports WHERE id = @reportId AND user_id = @userId');

    if (reportCheck.recordset.length === 0) {
      res.status(403).json({ error: 'No tienes permisos para editar este reporte' });
      return;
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
      .input('reportId', sql.Int, reportId)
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

    res.json({ message: 'Reporte actualizado exitosamente' });

  } catch (err: any) {
    console.error('Error updating report:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const deleteReport = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { reportId } = req.params;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    // Get user ID and verify report ownership
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Delete report (only if belongs to user)
    const deleteResult = await pool.request()
      .input('reportId', sql.Int, reportId)
      .input('userId', sql.Int, userId)
      .query('DELETE FROM Reports WHERE id = @reportId AND user_id = @userId');

    if (deleteResult.rowsAffected[0] === 0) {
      res.status(404).json({ error: 'Reporte no encontrado o no tienes permisos' });
      return;
    }

    res.json({ message: 'Reporte eliminado exitosamente' });

  } catch (err: any) {
    console.error('Error deleting report:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const markPetAsReturned = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { reportId } = req.params;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Update report status to returned
    const updateResult = await pool.request()
      .input('reportId', sql.Int, reportId)
      .input('userId', sql.Int, userId)
      .query(`
        UPDATE Reports 
        SET status = 'returned', updated_at = GETDATE()
        WHERE id = @reportId AND user_id = @userId
      `);

    if (updateResult.rowsAffected[0] === 0) {
      res.status(404).json({ error: 'Reporte no encontrado o no tienes permisos' });
      return;
    }

    res.json({ message: 'Reporte marcado como finalizado' });

  } catch (err: any) {
    console.error('Error marking as returned:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const addComment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { reportId } = req.params;
  const { comment } = req.body;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Insert comment
    const result = await pool.request()
      .input('reportId', sql.Int, reportId)
      .input('userId', sql.Int, userId)
      .input('comment', sql.VarChar, comment)
      .query(`
        INSERT INTO Comments (report_id, user_id, comment, created_at)
        OUTPUT INSERTED.id
        VALUES (@reportId, @userId, @comment, GETDATE())
      `);

    const commentId = result.recordset[0].id;

    res.status(201).json({ 
      message: 'Comentario agregado exitosamente',
      commentId: commentId.toString()
    });

  } catch (err: any) {
    console.error('Error adding comment:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const getComments = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { reportId } = req.params;

  try {
    const pool = await getDatabasePool();

    const result = await pool.request()
      .input('reportId', sql.Int, reportId)
      .query(`
        SELECT c.*, u.email as user_email
        FROM Comments c
        INNER JOIN Users u ON c.user_id = u.id_user
        WHERE c.report_id = @reportId
        ORDER BY c.created_at ASC
      `);

    const comments = result.recordset.map((comment: any) => ({
      id: comment.id.toString(),
      user: comment.user_email.split('@')[0],
      userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
      comment: comment.comment,
      isPinned: comment.is_pinned || false,
      createdAt: comment.created_at
    }));

    res.json({ comments });

  } catch (err: any) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

const pinComment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { commentId } = req.params;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    const pool = await getDatabasePool();

    // Toggle pin status
    await pool.request()
      .input('commentId', sql.Int, commentId)
      .query(`
        UPDATE Comments 
        SET is_pinned = CASE WHEN is_pinned = 1 THEN 0 ELSE 1 END
        WHERE id = @commentId
      `);

    res.json({ message: 'Estado de comentario actualizado' });

  } catch (err: any) {
    console.error('Error pinning comment:', err);
    res.status(500).json({ error: err.message || 'Error interno del servidor' });
  }
};

export default { 
  createReport, 
  getAllReports, 
  getUserReports, 
  getUserMissingReports, 
  getUserSightedReports, 
  getUserReportsByUsername,
  getReport, 
  updateReport, 
  deleteReport, 
  markPetAsReturned, 
  addComment, 
  getComments, 
  pinComment 
};
