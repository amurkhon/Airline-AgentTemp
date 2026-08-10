// Chat state management hook — will be implemented in Step 4
export function useChat() {
  return {
    messages: [],
    isLoading: false,
    sendMessage: async (_message: string) => {},
    resetChat: () => {},
  };
}
