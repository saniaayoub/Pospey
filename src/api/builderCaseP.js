import {store} from '../store/store';

export const createAsyncCases = (builder, asyncThunk, cases) => {
  builder
    .addCase(asyncThunk.pending, state => {
      state.pstatus = 'pending';
      state.perror = '';
      state.psuccess = '';
      state.ploading = true;

      if (cases.pending) cases.pending(state);
    })
    .addCase(asyncThunk.fulfilled, (state, action) => {
      if (cases.fulfilled) cases.fulfilled(state, action);

      state.pstatus = 'success';
      state.ploading = false;
    })
    .addCase(asyncThunk.rejected, (state, action) => {
      state.ploading = false;
      state.pstatus = 'error';
      state.perror = action.payload;
      if (cases.rejected) cases.rejected(state, action);
    });
};
