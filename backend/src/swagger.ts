const grupoParametro = {
    name: 'id',
    in: 'path',
    required: true,
    description: 'Identificador del grupo',
    schema: {
        type: 'integer',
        minimum: 1
    }
};

export const swaggerDocument = {
    openapi: '3.0.3',

    info: {
        title: 'La Juntada API',
        version: '1.0.0',
        description: 'API REST para gestionar gastos compartidos.'
    },

    servers: [
        {
            url: '/'
        }
    ],

    paths: {
        '/api/health': {
            get: {
                tags: ['Sistema'],
                summary: 'Comprobar estado del backend',
                responses: {
                    '200': { description: 'Servidor activo' }
                }
            }
        },

        '/api/grupos': {
            get: {
                tags: ['Grupos'],
                summary: 'Consultar grupos',
                responses: {
                    '200': { description: 'Listado de grupos' },
                    '500': { description: 'Error interno' }
                }
            }
        },

        '/api/grupos/{id}/integrantes': {
            parameters: [grupoParametro],

            get: {
                tags: ['Integrantes'],
                summary: 'Consultar integrantes',
                responses: {
                    '200': { description: 'Listado de integrantes' },
                    '400': { description: 'ID inválido' },
                    '500': { description: 'Error interno' }
                }
            },

            post: {
                tags: ['Integrantes'],
                summary: 'Registrar integrante',

                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['nombre'],
                                properties: {
                                    nombre: {
                                        type: 'string',
                                        maxLength: 100,
                                        example: 'Martin'
                                    }
                                }
                            }
                        }
                    }
                },

                responses: {
                    '201': { description: 'Integrante creado' },
                    '400': { description: 'Datos inválidos' },
                    '404': { description: 'Grupo inexistente' },
                    '409': { description: 'Integrante duplicado' },
                    '500': { description: 'Error interno' }
                }
            }
        },

        '/api/grupos/{id}/gastos': {
            parameters: [grupoParametro],

            get: {
                tags: ['Gastos'],
                summary: 'Consultar gastos',
                responses: {
                    '200': { description: 'Listado de gastos' },
                    '400': { description: 'ID inválido' },
                    '500': { description: 'Error interno' }
                }
            },

            post: {
                tags: ['Gastos'],
                summary: 'Registrar gasto compartido',

                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: [
                                    'descripcion',
                                    'monto',
                                    'pagadorId',
                                    'integrantesIds'
                                ],
                                properties: {
                                    descripcion: {
                                        type: 'string',
                                        maxLength: 200,
                                        example: 'Asado del domingo'
                                    },
                                    monto: {
                                        type: 'integer',
                                        minimum: 1,
                                        example: 40000
                                    },
                                    pagadorId: {
                                        type: 'integer',
                                        example: 1
                                    },
                                    integrantesIds: {
                                        type: 'array',
                                        minItems: 2,
                                        uniqueItems: true,
                                        items: {
                                            type: 'integer'
                                        },
                                        example: [1, 2, 3, 4]
                                    }
                                }
                            }
                        }
                    }
                },

                responses: {
                    '201': { description: 'Gasto registrado' },
                    '400': { description: 'Datos inválidos' },
                    '500': { description: 'Error interno' }
                }
            }
        }
    }
};