import {createSlice} from '@reduxjs/toolkit';
import { PackageListService } from '../service/PackageListService';

const initialState = {
  terms: [],
};

export const PackageListSlice = createSlice({
  name: 'PackageList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      PackageListService.endpoints.Package.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------PackageList---------------->',
            payload.Message,
          );
          state.terms = payload.Message;
        }
      },
    );
  },
});

export const {} = PackageListSlice.actions;

export default PackageListSlice.reducer;


