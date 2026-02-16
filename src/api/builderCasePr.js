import {store} from '../store/store';

export const createAsyncCases = (builder, asyncThunk, cases) => {
  builder
    .addCase(asyncThunk.pending, state => {
      state.prstatus = 'pending';
      state.prerror = '';
      state.prsuccess = '';
      state.prloading = true;

      if (cases.pending) cases.pending(state);
    })
    .addCase(asyncThunk.fulfilled, (state, action) => {
      if (cases.fulfilled) cases.fulfilled(state, action);

      state.prstatus = 'success';
      state.prloading = false;
    })
    .addCase(asyncThunk.rejected, (state, action) => {
      state.prloading = false;
      state.prstatus = 'error';

      state.prerror = action.payload;
      if (cases.rejected) cases.rejected(state, action);
    });
};
