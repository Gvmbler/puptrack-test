export async function POST(request: Request) {
    try {
      console.log('esta entrando al reports')
      const body = await request.json();
      console.log('Creating missing pet report:', body);
  
      // Validate required fields
      const { type, petType, date, location, description, images, status } = body;
      
      if (!type || !date || !location || !description || !images || images.length === 0) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Missing required fields'
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
  
      // Simulate creating a report (in a real app, this would save to database)
      const reportId = Date.now().toString();
      
      const reportData = {
        id: reportId,
        ...body,
        createdAt: new Date().toISOString(),
        userId: 'current-user', // In real app, get from auth token
        comments: [],
        isBookmarked: false
      };
  
      console.log('Created report:', reportData);
  
      return new Response(JSON.stringify({
        success: true,
        data: {
          reportId: reportId,
          report: reportData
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
      const url = new URL(request.url);
      const reportId = url.searchParams.get('id');
  
      if (reportId) {
        // Get specific report
        const reportData = {
          id: reportId,
          user: 'luca.f',
          userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
          timePublication: '• 18 h',
          date: '02/12/2024',
          address: 'Av. Santa Fe 1234, Palermo',
          type: 'perdido',
          description: 'Descripción del reporte de la mascota.',
          images: [
            'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg',
            'https://images.pexels.com/photos/2607544/pexels-photo-2607544.jpeg',
            'https://images.pexels.com/photos/1805164/pexels-photo-1805164.jpeg',
            'https://images.pexels.com/photos/1629781/pexels-photo-1629781.jpeg',
          ]
        };
  
        return new Response(JSON.stringify({
          success: true,
          data: reportData
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
  
      // Get all reports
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