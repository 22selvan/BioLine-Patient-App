import {createSlice} from '@reduxjs/toolkit';
import {CartDuplicateCheckService} from '../service/CartDuplicateCheckService';

const initialState = {
  terms: [],
};

export const CartDuplicateCheckSlice = createSlice({
  name: 'CartDuplicateCheck',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      CartDuplicateCheckService.endpoints.CartDuplicateCheck.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------CartDuplicateCheck---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = CartDuplicateCheckSlice.actions;

export default CartDuplicateCheckSlice.reducer;
