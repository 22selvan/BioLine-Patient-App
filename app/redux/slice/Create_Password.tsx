import {createSlice} from '@reduxjs/toolkit';
import { creat_Password } from '../service/CreatePassword';


const initialState = {
  login: [],
};

export const Creat_passwordSlice = createSlice({
  name: 'login',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addMatcher(
      creat_Password.endpoints.password.matchFulfilled,
      (state, {payload}) => {
        console.log('payload', payload);
        if (payload.Code === 200) {
          console.log(
            'APISUCCESS-------password---------------->',
            payload.Message,
          );
          state.login = payload.Message;
        }
      },
    );
  },
});

export const {} = Creat_passwordSlice.actions;

export default Creat_passwordSlice.reducer;