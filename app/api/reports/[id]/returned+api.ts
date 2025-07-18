export async function PUT(request: Request, { id }: { id: string }) {
    try {
      console.log('Marking pet as returned for report:', id);
  
      // Simulate marking pet as returned
      return new Response(JSON.stringify({
        success: true,
        message: 'Pet marked as returned successfully'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
  
    } catch (error) {
      console.error('Error marking pet as returned:', error);
      return new Response(JSON.stringify({
        success: false,
        error: 'Internal server error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }