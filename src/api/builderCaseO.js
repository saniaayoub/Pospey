import {store} from '../store/store';

export const createAsyncCases = (builder, asyncThunk, cases) => {
  builder
    .addCase(asyncThunk.pending, state => {
      state.ostatus = 'pending';
      state.oerror = '';
      state.osuccess = '';
      state.oloading = true;
      if (cases.pending) cases.pending(state);
    })
    .addCase(asyncThunk.fulfilled, (state, action) => {
      console.log(action.payload, 'fulfil');
      state.oloading = false;
      state.ostatus = 'success';

      if (cases.fulfilled) cases.fulfilled(state, action);
    })
    .addCase(asyncThunk.rejected, (state, action) => {
      console.log(action.payload, 'error');
      state.oloading = false;
      state.ostatus = 'error';
      state.oerror = action.payload;
      if (cases.rejected) cases.rejected(state, action);
    });
};
