import { FontAwesome, FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, useColorScheme, View } from "react-native";
import { Colors } from "./theme";

export default function Footer(){
    const router = useRouter();
    const iconSize = 25;
    const colorScheme = useColorScheme(); // returns 'light' or 'dark'
    const theme = Colors[colorScheme ?? 'light']; // fallback to light
  
    return(
        <View style = {[styles.footer,{backgroundColor:theme.background,borderTopColor:theme.border}]}>
            <Pressable onPress={() => {router.push('/')}} >
                <FontAwesome5 name="book-open" size={iconSize} color={theme.icon}></FontAwesome5>
            </Pressable>
             <Pressable onPress={() => {router.push('/analytics')}}>
                <FontAwesome5 name="calendar" size={iconSize} color={theme.icon}></FontAwesome5>
            </Pressable>
             <Pressable onPress={() => {router.push('/settings')}}>
                <FontAwesome5 name="cog" size={iconSize} color={theme.icon}></FontAwesome5>
            </Pressable>
        </View>)
}
 const styles = StyleSheet.create({
    footer :{flexDirection : 'row',justifyContent: 'space-around',padding:15,paddingBottom:20,borderTopWidth:1}
 })