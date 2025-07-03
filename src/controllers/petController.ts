import { Request, Response } from 'express';
import { sql, pool, poolConnect } from '../db.js';

interface AuthenticatedRequest extends Request {
  user?: { email: string };
}

const createPet = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  console.log('Creating pet with data:', req.body);
  
  const { name, gender, birthday, breed, conditions, contacts, cardColor, image } = req.body;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    await poolConnect;

    // Get user ID from email
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Handle image - convert base64 to buffer if provided, otherwise use NULL
    let imageBuffer = null;
    if (image && typeof image === 'string') {
      try {
        if (image.startsWith('data:image/')) {
          const base64Data = image.split(',')[1];
          imageBuffer = Buffer.from(base64Data, 'base64');
        } else if (image.startsWith('file://') || image.startsWith('content://')) {
          // For mobile file URIs, we'll store the URI as a string for now
          // In production, you'd want to fetch and convert the file to buffer
          console.log('Mobile file URI detected:', image);
          // For now, we'll leave imageBuffer as null and handle mobile images differently
        }
      } catch (error) {
        console.error('Error processing image:', error);
        // Continue with null image if processing fails
      }
    }

    // Insert pet into database - imagen column allows NULL
    const result = await pool.request()
      .input('nom', sql.VarChar, name)
      .input('gender', sql.VarChar, gender)
      .input('birthday', sql.VarChar, birthday)
      .input('raza', sql.VarChar, breed)
      .input('conditions', sql.VarChar, JSON.stringify(conditions || []))
      .input('contacts', sql.VarChar, JSON.stringify(contacts || []))
      .input('cardColor', sql.VarChar, cardColor)
      .input('imagen', sql.VarBinary, imageBuffer) // This can be NULL
      .input('id_user', sql.Int, userId)
      .query(`
        INSERT INTO Perro (nom, gender, birthday, raza, conditions, contacts, cardColor, imagen, id_user)
        OUTPUT INSERTED.id
        VALUES (@nom, @gender, @birthday, @raza, @conditions, @contacts, @cardColor, @imagen, @id_user)
      `);

    const petId = result.recordset[0].id;

    res.status(201).json({ 
      message: 'Mascota creada exitosamente',
      petId: petId
    });

  } catch (err: any) {
    console.error('Error creating pet:', err);
    res.status(500).json({ error: err.message });
  }
};

const getUserPets = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    await poolConnect;

    // Get user ID from email
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Get all pets for this user
    const petsResult = await pool.request()
      .input('id_user', sql.Int, userId)
      .query(`
        SELECT id, nom, gender, birthday, raza, conditions, contacts, cardColor, imagen
        FROM Perro 
        WHERE id_user = @id_user
        ORDER BY id DESC
      `);

    const pets = petsResult.recordset.map(pet => ({
      id: pet.id,
      name: pet.nom,
      gender: pet.gender,
      birthday: pet.birthday,
      breed: pet.raza,
      conditions: pet.conditions ? JSON.parse(pet.conditions) : [],
      contacts: pet.contacts ? JSON.parse(pet.contacts) : [],
      cardColor: pet.cardColor,
      image: pet.imagen ? `data:image/jpeg;base64,${pet.imagen.toString('base64')}` : null
    }));

    res.json({ pets });

  } catch (err: any) {
    console.error('Error fetching pets:', err);
    res.status(500).json({ error: err.message });
  }
};

const updatePet = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { petId } = req.params;
  const { name, gender, birthday, breed, conditions, contacts, cardColor, image } = req.body;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    await poolConnect;

    // Verify pet belongs to user
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Check if pet belongs to user
    const petCheck = await pool.request()
      .input('petId', sql.Int, petId)
      .input('userId', sql.Int, userId)
      .query('SELECT id FROM Perro WHERE id = @petId AND id_user = @userId');

    if (petCheck.recordset.length === 0) {
      res.status(403).json({ error: 'No tienes permisos para editar esta mascota' });
      return;
    }

    // Handle image update
    let imageBuffer = null;
    if (image && typeof image === 'string') {
      try {
        if (image.startsWith('data:image/')) {
          const base64Data = image.split(',')[1];
          imageBuffer = Buffer.from(base64Data, 'base64');
        }
      } catch (error) {
        console.error('Error processing image:', error);
      }
    }

    // Update pet
    const updateQuery = imageBuffer 
      ? `UPDATE Perro SET nom = @nom, gender = @gender, birthday = @birthday, raza = @raza, 
         conditions = @conditions, contacts = @contacts, cardColor = @cardColor, imagen = @imagen 
         WHERE id = @petId`
      : `UPDATE Perro SET nom = @nom, gender = @gender, birthday = @birthday, raza = @raza, 
         conditions = @conditions, contacts = @contacts, cardColor = @cardColor 
         WHERE id = @petId`;

    const request = pool.request()
      .input('nom', sql.VarChar, name)
      .input('gender', sql.VarChar, gender)
      .input('birthday', sql.VarChar, birthday)
      .input('raza', sql.VarChar, breed)
      .input('conditions', sql.VarChar, JSON.stringify(conditions || []))
      .input('contacts', sql.VarChar, JSON.stringify(contacts || []))
      .input('cardColor', sql.VarChar, cardColor)
      .input('petId', sql.Int, petId);

    if (imageBuffer) {
      request.input('imagen', sql.VarBinary, imageBuffer);
    }

    await request.query(updateQuery);

    res.json({ message: 'Mascota actualizada exitosamente' });

  } catch (err: any) {
    console.error('Error updating pet:', err);
    res.status(500).json({ error: err.message });
  }
};

const deletePet = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { petId } = req.params;
  const userEmail = req.user?.email;

  if (!userEmail) {
    res.status(401).json({ error: 'Usuario no autenticado' });
    return;
  }

  try {
    await poolConnect;

    // Get user ID and verify pet ownership
    const userResult = await pool.request()
      .input('email', sql.VarChar, userEmail)
      .query('SELECT id_user FROM Users WHERE email = @email');

    if (userResult.recordset.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }

    const userId = userResult.recordset[0].id_user;

    // Delete pet (only if belongs to user)
    const deleteResult = await pool.request()
      .input('petId', sql.Int, petId)
      .input('userId', sql.Int, userId)
      .query('DELETE FROM Perro WHERE id = @petId AND id_user = @userId');

    if (deleteResult.rowsAffected[0] === 0) {
      res.status(404).json({ error: 'Mascota no encontrada o no tienes permisos' });
      return;
    }

    res.json({ message: 'Mascota eliminada exitosamente' });

  } catch (err: any) {
    console.error('Error deleting pet:', err);
    res.status(500).json({ error: err.message });
  }
};

export default { createPet, getUserPets, updatePet, deletePet };