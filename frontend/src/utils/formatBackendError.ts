export function formatBackendError(error: unknown): string {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('unauthorized')) {
      return 'You do not have permission to perform this action.';
    }
    
    if (message.includes('not found') || message.includes('does not exist')) {
      return 'The requested resource was not found.';
    }
    
    if (message.includes('already exists')) {
      return 'This item already exists.';
    }
    
    if (message.includes('invalid')) {
      return 'Invalid input provided.';
    }
    
    if (message.includes('network') || message.includes('fetch')) {
      return 'Network error. Please check your connection.';
    }
    
    return error.message;
  }
  
  return 'An unexpected error occurred.';
}
