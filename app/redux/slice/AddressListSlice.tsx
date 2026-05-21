import {createSlice} from '@reduxjs/toolkit';
import { AddressListService } from '../service/AddressListService';

const initialState = {
  terms: [],
};

export const AddressListSlice = createSlice({
  name: 'AddressList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      AddressListService.endpoints.AddressList.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------AddressList---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = AddressListSlice.actions;

export default AddressListSlice.reducer;


