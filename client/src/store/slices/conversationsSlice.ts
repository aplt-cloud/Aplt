import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface ConversationsState {
  list: any[];
  unreadCounts: Record<string, number>;
  loading: boolean;
}

const initialState: ConversationsState = {
  list: [],
  unreadCounts: {},
  loading: false,
};

const conversationsSlice = createSlice({
  name: 'conversations',
  initialState,
  reducers: {
    setConversations: (state, action: PayloadAction<any[]>) => {
      state.list = action.payload;
    },
    updateUnreadCount: (state, action: PayloadAction<{ conversationId: string; count: number }>) => {
      state.unreadCounts[action.payload.conversationId] = action.payload.count;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setConversations, updateUnreadCount, setLoading } = conversationsSlice.actions;
export default conversationsSlice.reducer;
