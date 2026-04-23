import { COLORS } from "@/styles/global.colors";
import { Text } from "@react-navigation/elements";
import LottieView from "lottie-react-native";
import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState
} from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";

type StatusType = "success" | "error" | "loading";

interface StatusState {
    visible: boolean;
    type: StatusType;
    message?: string;
    title?: string;
}

interface StatusContextProps {
    show: (type: StatusType, message?: string) => void;
    success: (message?: string) => void;
    error: (message?: string) => void;
    loading: <T = any>(
        title: string,
        fn: () => Promise<T>
    ) => Promise<T>;

    hide: () => void;
    state: StatusState;
}

const StatusContext = createContext<StatusContextProps | null>(null);

interface Props {
    children: ReactNode;
}

export function StatusProvider({ children }: Props) {

    const [state, setState] = useState<StatusState>({
        visible: false,
        type: "success",
        message: ""
    });

    const show = useCallback((type: StatusType, message = "", title = "") => {
        setState({
            visible: true,
            type,
            message,
            title
        });
    }, []);

    const success = useCallback((message = "Operação realizada com sucesso.") => {
        show("success", message);
    }, [show]);

    const error = useCallback((message = "Ocorreu um erro.") => {
        show("error", message);
    }, [show]);

    const loading = useCallback(
        async function <T>(title: string, fn: () => Promise<T>): Promise<T> {
            try {
                setState({
                    visible: true,
                    type: "loading",
                    title,
                });

                const result = await fn();

                setState({
                    visible: false,
                    type: "loading",
                });

                return result;
            } catch (err) {
                setState({
                    visible: false,
                    type: "loading",
                });

                throw err;
            }
        },
        []
    );

    const hide = useCallback(() => {
        setState(prev => ({
            ...prev,
            visible: false
        }));
    }, []);

    return (
        <StatusContext.Provider
            value={{
                show,
                success,
                error,
                loading,
                hide,
                state,
            }}
        >
            {children}
            <StatusModal />
        </StatusContext.Provider>
    );
}

function StatusModal() {
    const { state, hide } = useStatus();
    const { visible, type, message, title } = state;

    const isSuccess = type === "success";
    const isError = type === "error";
    const isLoading = type === "loading";

    // Auto-hide on success/error after 2 seconds
    useEffect(() => {
        if (visible && !isLoading) {
            const timer = setTimeout(() => {
                hide();
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [visible, isLoading, hide]);

    return (
        <Modal visible={visible} transparent animationType="fade">
            <Pressable
                style={styles.overlay}
                onPress={!isLoading ? hide : undefined}
            >
                <View style={[
                    styles.card,
                    isSuccess && styles.successCard,
                    isError && styles.errorCard,
                    isLoading && styles.loadingCard
                ]}>
                    <LottieView
                        source={
                            type === "loading"
                                ? require("@/assets/images/loading.json")
                                : isSuccess
                                    ? require("@/assets/images/success.json")
                                    : require("@/assets/images/error.json")
                        }
                        autoPlay
                        loop={type === "loading"}
                        style={styles.animation}
                    />

                    <Text style={[
                        styles.label,
                        isLoading && { color: COLORS.mutedForeground }
                    ]}>
                        {type === "loading" ? title?.split('\n')[0] : type === "success" ? "Sucesso" : "Erro"}
                    </Text>

                    <Text style={[
                        styles.message,
                        isLoading && { color: COLORS.mutedForeground }
                    ]}>
                        {message}
                    </Text>
                </View>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },

    card: {
        width: "100%",
        maxWidth: 280,
        backgroundColor: COLORS.card,
        borderRadius: 20,
        padding: 24,
        alignItems: "center",

        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },

    successCard: {
        backgroundColor: COLORS.card,
    },

    errorCard: {
        backgroundColor: COLORS.card,
    },

    loadingCard: {
        backgroundColor: COLORS.card,
    },

    animation: {
        width: 100,
        height: 100,
    },

    label: {
        marginTop: 16,
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.foreground,
    },

    message: {
        marginTop: 8,
        textAlign: "center",
        fontSize: 14,
        color: COLORS.mutedForeground,
        lineHeight: 20,
    },
});

export function useStatus() {

    const ctx = useContext(StatusContext);

    if (!ctx) {
        throw new Error("useStatus must be used inside StatusProvider");
    }

    return ctx;
}