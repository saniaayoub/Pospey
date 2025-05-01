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
      console.log(action.payload, 'fulfil');
      state.ploading = false;
      state.pstatus = 'success';

      if (cases.fulfilled) cases.fulfilled(state, action);
    })
    .addCase(asyncThunk.rejected, (state, action) => {
      console.log(action.payload, 'error');
      state.ploading = false;
      state.pstatus = 'error';
      state.perror = action.payload;
      if (cases.rejected) cases.rejected(state, action);
    });
};
