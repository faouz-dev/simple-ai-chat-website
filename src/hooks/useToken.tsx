import { useContext } from "react";
import { tokenContext } from "../context/token/tokenContext";

export function useToken() {
  const token = useContext(tokenContext);
  return token!;
}
