import express from 'express';
import { Request, Response } from 'express';
import { sql, getDatabasePool } from '../db.js';

interface AuthenticatedRequest extends Request {
  user?: { email: string };
}

const getUserStats = async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params;
  
  try {
    const pool = await getDatabasePool();
    
    const stats = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT 
          COUNT(*) as total_reports,
          SUM(CASE WHEN type = 'missing' THEN 1 ELSE 0 END) as missing_reports,
          SUM(CASE WHEN type = 'sighted' THEN 1 ELSE 0 END) as sighting_reports,
          SUM(CASE WHEN is_own_pet = 1 THEN 1 ELSE 0 END) as own_pet_reports
        FROM Reports 
        WHERE user_id = @userId AND status = 'active'
      `);
    
    res.json(stats.recordset[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

const getUserMissingReports = async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params;
  
  try {
    const pool = await getDatabasePool();
    
    const reports = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT r.*, p.nom as pet_name, p.imagen as pet_image
        FROM Reports r
        LEFT JOIN Perro p ON r.pet_id = p.id
        WHERE r.user_id = @userId AND r.type = 'missing'
        ORDER BY r.created_at DESC
      `);
    
    res.json({ reports: reports.recordset });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

const getUserSightedReports = async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.params;
  
  try {
    const pool = await getDatabasePool();
    
    const reports = await pool.request()
      .input('userId', sql.Int, parseInt(userId))
      .query(`
        SELECT r.*, 
               CASE WHEN r.pet_id IS NOT NULL THEN p.nom ELSE NULL END as pet_name
        FROM Reports r
        LEFT JOIN Perro p ON r.pet_id = p.id
        WHERE r.user_id = @userId AND r.type = 'sighted'
        ORDER BY r.created_at DESC
      `);
    
    res.json({ reports: reports.recordset });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export default { 
  getUserStats, 
  getUserMissingReports, 
  getUserSightedReports
};
