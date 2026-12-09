import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '6536eacb9a0946698ebebe8ff0abe183'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '7cfe0dd628374d1f9894a270c1511b4e'
                    }
                }
            }
        }
    }
}
