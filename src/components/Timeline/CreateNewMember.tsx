"use client";

import { IMembersPostRequest } from "@/app/api/members/types";
import api from "@/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { DialogTitle } from "@radix-ui/react-dialog";
import { ControllerRenderProps, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../ui/button";
import { ColorPicker } from "../ui/color-picker";
import { DialogHeader } from "../ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";

const FormSchema = z.object({
  name: z
    .string()
    .trim()
    .refine(
      (value) => {
        const parts = value.split(/\s+/);
        if (parts.length < 2) return false;
        return parts.every((part) => part.length >= 3);
      },
      {
        message: "Informe o nome e sobrenome do integrante.",
      }
    ),
  color: z.string(),
});

const CreateNewMember = () => {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      color: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    const { name, color } = data;
    const request: IMembersPostRequest = {
      projectId: "2AF7DA60-EED6-4FA1-9620-FA7C3799FE5F",
      name,
      color,
    };
    await api.post("/members", request);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Criar novo integrante</DialogTitle>
      </DialogHeader>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-6"
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Nome Sobrenome"
                    {...field}
                    autoComplete="off"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="color"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cor</FormLabel>
                <FormControl>
                  <div className="bg-white flex flex-col items-start gap-4 rounded-sm">
                    <ColorPicker
                      name="color"
                      field={
                        field as unknown as ControllerRenderProps<
                          { color: string },
                          "color"
                        >
                      }
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-end w-full">
            <Button
              className="min-w-48 bg-green-500 font-bold text-base text-green-950 cursor-pointer hover:text-white hover:bg-green-700 transition-colors"
              type="submit"
            >
              Criar
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
};

export default CreateNewMember;
