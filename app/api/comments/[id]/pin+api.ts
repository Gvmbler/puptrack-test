export async function PUT(request: Request, { id }: { id: string }) {
    try {
      console.log('Toggling pin status for comment:', id);
  
      // Simulate toggling pin status
      return new Response(JSON.stringify({
        success: true,
        message: 'Comment pin status updated'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
  
    } catch (error) {
      console.error('Error toggling comment pin:', error);
      return new Response(JSON.stringify({
        success: false,
        error: 'Internal server error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }