export async function GET(request: Request, { id }: { id: string }) {
    try {
      console.log('Fetching comments for report:', id);
  
      // Sample comments data
      const comments = [
        {
          id: '1',
          user: 'martu_12',
          userAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
          comment: '¡Lo vi cerca de la plaza!',
          isPinned: true,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          user: 'juan_perez',
          userAvatar: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg',
          comment: 'Parece estar en buen estado',
          isPinned: false,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
      ];
  
      return new Response(JSON.stringify({
        success: true,
        data: { comments }
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
  
    } catch (error) {
      console.error('Error fetching comments:', error);
      return new Response(JSON.stringify({
        success: false,
        error: 'Internal server error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }
  
  export async function POST(request: Request, { id }: { id: string }) {
    try {
      const body = await request.json();
      console.log('Adding comment to report:', id, body);
  
      const { comment } = body;
      
      if (!comment || !comment.trim()) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Comment is required'
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
  
      // Simulate adding comment
      const newComment = {
        id: Date.now().toString(),
        user: 'current_user',
        userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
        comment: comment.trim(),
        isPinned: false,
        createdAt: new Date().toISOString(),
      };
  
      return new Response(JSON.stringify({
        success: true,
        data: { comment: newComment },
        message: 'Comment added successfully'
      }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      });
  
    } catch (error) {
      console.error('Error adding comment:', error);
      return new Response(JSON.stringify({
        success: false,
        error: 'Internal server error'
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }