export async function GET(request: Request, { id }: { id: string }) {
    try {
      console.log('Fetching report:', id);
  
      // Sample report data
      const reportData = {
        id: id,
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
  
  export async function DELETE(request: Request, { id }: { id: string }) {
    try {
      console.log('Deleting report:', id);
  
      // Simulate deleting report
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
  
  export async function PUT(request: Request, { id }: { id: string }) {
    try {
      const body = await request.json();
      console.log('Updating report:', id, body);
  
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