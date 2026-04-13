import React, { useEffect, useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import {
  CREATE_TODO,
  GET_TODOS,
  TOGGLE_TODO,
  UPDATED_TODO,
} from "./queries/todoQuery";
import type {
  CreateTodoResponse,
  CreateTodoVariables,
  Todo,
  TodoType,
} from "./types";

function App() {
  const [todo, setTodo] = useState("");
  const [todos, setTodos] = useState<Array<Todo>>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const { loading, error, data } = useQuery<TodoType>(GET_TODOS);

  const [createTodo, { data: newTodo, loading: cLoading }] = useMutation<
    CreateTodoResponse,
    CreateTodoVariables
  >(CREATE_TODO);
  const [toggleComplete] = useMutation(TOGGLE_TODO);
  const [updateTodo] = useMutation(UPDATED_TODO);
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      await createTodo({
        variables: { todo },
      });
      setTodo("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  useEffect(() => {
    if (data?.todos) setTodos(data?.todos);
  }, [data]);
  useEffect(() => {
    if (newTodo?.createTodo) {
      setTodos((prev) => [newTodo.createTodo, ...prev]);
    }
  }, [newTodo]);

  const handleToggle = (data: boolean, id: number) => {
    console.log("data", data, id);
    const updateTodo1 = todos.map((item) => {
      if (item.id === id) {
        return { ...item, completed: data };
      } else {
        return item;
      }
    });

    toggleComplete({ variables: { id: id, data: data } });
    setTodos(updateTodo1);
  };

  const handleUpdate = async (id: number, value: string) => {
    const prev = [...todos];

    const updated = todos.map((item) =>
      item.id === id ? { ...item, todo: value } : item,
    );

    setTodos(updated);
    setEditId(null);

    try {
      await updateTodo({
        variables: { id, todo: value },
      });
    } catch (err) {
      setTodos(prev);
      console.log(err);
    }
  };
  return (
    <div
      className="h-screen flex justify-center items-center
     bg-blue-50"
    >
      <div className="w-full px-2 md:w-[60vw] rounded-md bg-blue-100 h-[60vh]">
        <h1 className="text-xl font-bold my-2">What's you are doiing today?</h1>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            className="w-full bg-white  p-2 outline-none rounded-md"
            placeholder="Enter your todo here..."
            value={todo}
            onChange={(e) => setTodo(e.target.value)}
            disabled={cLoading}
          />
        </form>

        <div className="h-[50vh] mt-4">
          {loading && <p>Loading...</p>}
          {error && <p className="text-red-300">{error.message}</p>}

          {todos &&
            todos.map((todo) => (
              <div
                className="flex justify-between p-2  items-center bg-blue-400 mb-2 rounded-xl"
                key={todo.id}
              >
                {editId === todo.id ? (
                  <form
                    className="w-full"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleUpdate(todo.id, editText);
                    }}
                  >
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-1/2 bg-white rounded-md outline-none p-0.5 "
                    />
                  </form>
                ) : (
                  <p className={`${todo.completed ? "line-through" : ""}`}>
                    {todo.todo}
                  </p>
                )}

                <div className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={(e) => {
                      handleToggle(e.target.checked, todo.id);
                    }}
                  />
                  <p onClick={() => setEditId(todo.id)}>Edit</p>
                  <p>Del</p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default App;
