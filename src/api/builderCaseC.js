import {store} from '../store/store';

export const createAsyncCases = (builder, asyncThunk, cases) => {
  builder
    .addCase(asyncThunk.pending, state => {
      state.cstatus = 'pending';
      state.cerror = '';
      state.csuccess = '';
      state.cloading = true;
      if (cases.pending) cases.pending(state);
    })
    .addCase(asyncThunk.fulfilled, (state, action) => {
      state.cloading = false;
      state.cstatus = 'success';
      if (cases.fulfilled) cases.fulfilled(state, action);
    })
    .addCase(asyncThunk.rejected, (state, action) => {
      state.cloading = false;
      state.cstatus = 'error';
      state.cerror = action.payload;
      if (cases.rejected) cases.rejected(state, action);
    });
};
