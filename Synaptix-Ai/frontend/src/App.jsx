import { useEffect } from "react";
import Home from "./pages/Home";
import getCurrentuser from "./featues/getCurrentUser";
import { useDispatch } from "react-redux";
import { setUserData } from "./redux/userSlice";

const App = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    const getuser = async () => {
      const data = await getCurrentuser();
      dispatch(setUserData(data));
    };
    getuser();
  }, []);

  return (
    <>
      <Home />
    </>
  );
};

export default App;
