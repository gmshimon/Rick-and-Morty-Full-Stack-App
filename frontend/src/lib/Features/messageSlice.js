import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axiosSecure from '../../Utils/axiosSecure'

const initialState = {
  messages: [], // { id, role: 'user'|'assistant', content, timestamp }
  isFetchLoading: false,
  isFetchSuccess: false,
  isFetchError: false,
  isSendMessageLoading: false,
  isSendMessageSuccess: false,
  isSendMessageError: false
}

export const fetchMessages = createAsyncThunk(
  'fetchMessages',
  async (characterId) => {
    const res = await axiosSecure.get(`/message/${characterId}`)
    // API returns an array of { characterId, role, content, createdAt, ... }
    // Keep IDs stable when available so React keys don't reshuffle
    return res.data.data.map((m, idx) => ({
      id: m._id || idx,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
    }))
  }
)

export const sendMessage = createAsyncThunk(
  'sendMessage',
  async ({ characterId, text }) => {
    // The backend streams text/event-stream; Axios resolves with the full text body.
    const response = await axiosSecure.post('/message', {
      characterId,
      userMessage: text,
    })

    // Extract plain text (fallback to OpenAI-style shape if it changes).
    const assistantText =
      typeof response.data === 'string'
        ? response.data
        : response.data?.assistant ||
          response.data?.choices?.[0]?.message?.content ||
          ''

    const timestamp = new Date().toISOString()
    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: timestamp,
    }
    const assistantMessage = {
      id: `assistant-${Date.now() + 1}`,
      role: 'assistant',
      content: assistantText,
      createdAt: timestamp,
    }

    return { userMessage, assistantMessage }
  }
)
const messagesSlice = createSlice({
    name: 'messages',
    initialState,
    reducers: {
      reset: (state) => {
        state.messages = []
        state.isFetchLoading = false
        state.isFetchSuccess = false
        state.isFetchError = false
        state.isSendMessageLoading = false
        state.isSendMessageSuccess = false
        state.isSendMessageError = false
        state.isSendMessageLoading = false
        state.isSendMessageSuccess = false
        state.isSendMessageError = false
      },
      addMessage: (state, action) => {
        state.messages.push(action.payload)
      }
    },
    extraReducers: (builder) => {
      builder
      .addCase(fetchMessages.pending, (state) => {
        state.isFetchLoading = true
        state.isFetchSuccess = false
        state.isFetchError = false
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messages = action.payload
        state.isFetchLoading = false
        state.isFetchSuccess = true
      })
      .addCase(fetchMessages.rejected, (state) => {
        state.isFetchSuccess = false
        state.isFetchLoading = false
        state.isFetchError = true
      })
        .addCase(sendMessage.pending, (state) => {
          state.isSendMessageLoading = true
          state.isSendMessageSuccess = false
          state.isSendMessageError = false
        })
        .addCase(sendMessage.fulfilled, (state, action) => {
          const { userMessage, assistantMessage } = action.payload
          state.messages.push(userMessage)
          if (assistantMessage?.content) state.messages.push(assistantMessage)
          state.isSendMessageLoading = false
          state.isSendMessageSuccess = true
        })
        .addCase(sendMessage.rejected, (state) => {
          state.isSendMessageLoading = false
          state.isSendMessageError = true
        })
    },
  })
  
  export const { reset,addMessage  } = messagesSlice.actions
  export default messagesSlice.reducer
